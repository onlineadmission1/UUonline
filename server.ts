import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import express from 'express';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
const UPLOAD_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');
const UPSTREAM_TIMEOUT_MS = 12000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = UPSTREAM_TIMEOUT_MS
): Promise<Response> {
  return fetch(url, {
    ...init,
    signal: init.signal ?? AbortSignal.timeout(timeoutMs),
  });
}

const RAW_SUPABASE_API_URL = (
  process.env.SUPABASE_API_URL || 'https://alczjjbvtiepelkttarr.supabase.co/rest/v1/'
).replace(/\/+$/, '');
const SUPABASE_API_KEY =
  process.env.SUPABASE_API_KEY || 'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9';
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const SUPABASE_TABLE_NAME = /^[a-zA-Z0-9_]+$/.test(process.env.SUPABASE_TABLE_NAME || 'leads')
  ? process.env.SUPABASE_TABLE_NAME || 'leads'
  : 'leads';

const LEAD_RATE_WINDOW_MS = 15 * 60 * 1000;
const LEAD_RATE_MAX = 25;
const API_RATE_WINDOW_MS = 5 * 60 * 1000;
const API_RATE_MAX = 60;
const LEAD_DEDUP_WINDOW_MS = 10 * 60 * 1000;

const leadRateStore = new Map<string, { count: number; resetAt: number }>();
const apiRateStore = new Map<string, { count: number; resetAt: number }>();
const leadDedupStore = new Map<string, number>();

function checkWindowRateLimit(
  store: Map<string, { count: number; resetAt: number }>,
  key: string,
  max: number,
  windowMs: number
): boolean {
  const now = Date.now();
  if (store.size > 5000) {
    for (const [k, val] of store.entries()) {
      if (val.resetAt <= now) store.delete(k);
    }
  }
  const entry = store.get(key);
  if (!entry || entry.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) {
    return false;
  }
  entry.count += 1;
  return true;
}

function isDuplicateLeadSubmission(key: string): boolean {
  const now = Date.now();
  if (leadDedupStore.size > 5000) {
    for (const [k, exp] of leadDedupStore.entries()) {
      if (exp <= now) leadDedupStore.delete(k);
    }
  }
  const expiresAt = leadDedupStore.get(key);
  return Boolean(expiresAt && expiresAt > now);
}

function markLeadSubmitted(key: string): void {
  leadDedupStore.set(key, Date.now() + LEAD_DEDUP_WINDOW_MS);
}

function getClientIp(req: express.Request): string {
  const ip = (req.ip || req.socket?.remoteAddress || 'unknown').trim();
  return ip || 'unknown';
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isAllowedOrigin(req: express.Request): boolean {
  const originHeader = req.get('origin');
  if (!originHeader) return true;
  try {
    const parsedOrigin = new URL(originHeader);
    const reqHost = String(req.get('host') || '').toLowerCase();
    if (reqHost && parsedOrigin.host.toLowerCase() === reqHost) {
      return true;
    }
    const configuredAppUrl = (process.env.APP_URL || '').trim();
    if (configuredAppUrl) {
      try {
        const parsedApp = new URL(configuredAppUrl);
        if (parsedOrigin.host.toLowerCase() === parsedApp.host.toLowerCase()) {
          return true;
        }
      } catch {
        // Ignore malformed APP_URL
      }
    }
    return false;
  } catch {
    return false;
  }
}

function getSupabaseTableEndpoint(): string {
  const parsed = new URL(RAW_SUPABASE_API_URL);
  if (parsed.protocol !== 'https:') {
    throw new Error('Supabase API URL must use HTTPS.');
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.startsWith('169.254.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  ) {
    throw new Error('Invalid Supabase API host.');
  }
  return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}/${encodeURIComponent(SUPABASE_TABLE_NAME)}`;
}

interface FirebaseConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

function loadFirebaseConfig(): FirebaseConfig {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  return JSON.parse(raw) as FirebaseConfig;
}

function configIdOrDefault(id: string): string {
  return id || '(default)';
}

const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function isValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii');
    const webp = buffer.subarray(8, 12).toString('ascii');
    return riff === 'RIFF' && webp === 'WEBP';
  }
  return false;
}

async function verifyAdminBearerToken(
  authHeader: string | undefined,
  config: FirebaseConfig
): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return null;

  const lookupRes = await fetchWithTimeout(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(config.apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!lookupRes.ok) return null;

  const lookupData = (await lookupRes.json()) as {
    users?: Array<{ localId?: string; emailVerified?: boolean }>;
  };
  const user = lookupData.users?.[0];
  if (!user?.localId || !user.emailVerified) return null;

  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(user.localId)}`;
  const adminRes = await fetchWithTimeout(adminDocUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!adminRes.ok) return null;

  return user.localId;
}

const UUID_MEDIA_FILE_REGEX =
  /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(png|jpg|webp|gif)$/i;

async function persistMediaBlobToFirestore(
  config: FirebaseConfig,
  idToken: string,
  fileId: string,
  adminUid: string,
  mimeType: string,
  base64Data: string,
  sizeBytes: number
): Promise<boolean> {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const docName = `projects/${config.projectId}/databases/${dbId}/documents/public_media/${fileId}`;
  const commitUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents:commit`;

  const resp = await fetchWithTimeout(commitUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      writes: [
        {
          currentDocument: { exists: false },
          update: {
            name: docName,
            fields: {
              mimeType: { stringValue: mimeType },
              dataBase64: { stringValue: base64Data },
              sizeBytes: { integerValue: String(sizeBytes) },
              uploadedBy: { stringValue: adminUid },
            },
          },
          updateTransforms: [
            {
              fieldPath: 'createdAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
        },
      ],
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    console.error('Firestore public_media commit error:', resp.status, errText);
    return false;
  }
  return true;
}

async function fetchMediaBlobFromFirestore(
  config: FirebaseConfig,
  fileId: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents/public_media/${encodeURIComponent(fileId)}`;
  const resp = await fetchWithTimeout(docUrl).catch(() => null);
  if (!resp || !resp.ok) return null;

  const doc = (await resp.json().catch(() => null)) as {
    fields?: {
      mimeType?: { stringValue?: string };
      dataBase64?: { stringValue?: string };
    };
  } | null;

  const mimeType = doc?.fields?.mimeType?.stringValue || '';
  const dataBase64 = doc?.fields?.dataBase64?.stringValue || '';
  if (!MIME_TO_EXT[mimeType] || !dataBase64) return null;

  const buffer = Buffer.from(dataBase64, 'base64');
  if (buffer.length === 0 || !isValidImageSignature(buffer, mimeType)) {
    return null;
  }
  return { buffer, mimeType };
}

async function deleteMediaBlobFromFirestore(
  config: FirebaseConfig,
  idToken: string,
  fileId: string
): Promise<void> {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents/public_media/${encodeURIComponent(fileId)}`;
  await fetchWithTimeout(docUrl, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${idToken}` },
  }).catch(() => null);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getSafeOrigin(req: express.Request): string {
  const rawProto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';

  const rawHost = String(req.headers.host || '').trim();
  const safeHost = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(rawHost)
    ? rawHost
    : 'uuadmission.online';
  return `${proto}://${safeHost}`;
}

async function fetchPublishedFromFirestoreRest(config: FirebaseConfig) {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;

  const [blogsRes, catsRes] = await Promise.all([
    fetchWithTimeout(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'blogs' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
          limit: 500,
        },
      }),
    }).catch(() => null),
    fetchWithTimeout(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'categories' }],
          limit: 200,
        },
      }),
    }).catch(() => null),
  ]);

  const blogs: Array<{ slug: string; publishedAt: string; robots: string }> = [];
  if (blogsRes && blogsRes.ok) {
    const rows = (await blogsRes.json()) as Array<{
      document?: {
        fields?: Record<string, { stringValue?: string }>;
      };
    }>;
    for (const row of rows) {
      const f = row.document?.fields;
      const slug = f?.slug?.stringValue;
      const robots = f?.robots?.stringValue || 'index, follow';
      if (slug && !robots.startsWith('noindex')) {
        blogs.push({
          slug,
          publishedAt: f?.publishedAt?.stringValue || '',
          robots,
        });
      }
    }
  }

  const categories: string[] = [];
  if (catsRes && catsRes.ok) {
    const rows = (await catsRes.json()) as Array<{
      document?: {
        fields?: Record<string, { stringValue?: string }>;
      };
    }>;
    for (const row of rows) {
      const slug = row.document?.fields?.slug?.stringValue;
      if (slug) categories.push(slug);
    }
  }

  return { blogs, categories };
}

async function checkUpstreamHealth(config: FirebaseConfig): Promise<{
  firestore: 'ok' | 'degraded';
  supabase: 'ok' | 'degraded';
}> {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;

  const [firestoreResp, supabaseResp] = await Promise.all([
    fetchWithTimeout(
      firestoreUrl,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'categories' }],
            limit: 1,
          },
        }),
      },
      5000
    ).catch(() => null),
    fetchWithTimeout(
      RAW_SUPABASE_API_URL,
      {
        method: 'GET',
        headers: {
          apikey: SUPABASE_API_KEY,
        },
      },
      5000
    ).catch(() => null),
  ]);

  return {
    firestore: firestoreResp && firestoreResp.ok ? 'ok' : 'degraded',
    supabase: supabaseResp && supabaseResp.status < 500 ? 'ok' : 'degraded',
  };
}

async function startServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const firebaseConfig = loadFirebaseConfig();
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  // Fast compression for HTML, CSS, JS, JSON, SVG, XML
  app.use(compression({ threshold: 1024 }));

  // Baseline Security Headers & Production CSP
  app.use((req, res, next) => {
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const isHttps = proto === 'https' || req.secure;

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (isHttps) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }

    if (req.path.startsWith('/api/') || req.path.startsWith('/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    if (isProd) {
      const cspDirectives = [
        "default-src 'self'",
        "script-src 'self' https://apis.google.com https://www.gstatic.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: blob: https:",
        "font-src 'self' https://fonts.gstatic.com data:",
        "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
        "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'self' https://aistudio.google.com https://*.googleusercontent.com",
      ];
      if (isHttps) {
        cspDirectives.push('upgrade-insecure-requests');
      }
      res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    }

    next();
  });

  // Legacy logo PNG -> WebP permanent redirect (preserves search-indexed URLs)
  app.get('/assets/images/24_onlineUU.png', (_req, res) => {
    res.redirect(301, '/assets/images/24_onlineUU.webp');
  });

  // Render liveness health check (<5ms, zero external I/O)
  app.get('/healthz', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      status: 'ok',
      uptimeSec: Math.round(process.uptime()),
    });
  });

  // Diagnostic API health endpoint (pass ?deep=1 for live Firestore & Supabase connectivity checks)
  app.get('/api/health', async (req, res) => {
    const clientIp = getClientIp(req);
    if (!checkWindowRateLimit(apiRateStore, `health:${clientIp}`, API_RATE_MAX, API_RATE_WINDOW_MS)) {
      res.status(429).json({ error: 'Too many requests.' });
      return;
    }

    res.setHeader('Cache-Control', 'no-store');
    if (req.query.deep !== '1') {
      res.status(200).json({
        status: 'ok',
        uptimeSec: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const startedAt = Date.now();
    const checks = await checkUpstreamHealth(firebaseConfig);
    const healthy = checks.firestore === 'ok' && checks.supabase === 'ok';
    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      uptimeSec: Math.round(process.uptime()),
      latencyMs: Date.now() - startedAt,
      checks,
      timestamp: new Date().toISOString(),
    });
  });

  // Route-scoped JSON parsers (2 MB only for admin image upload, 100 KB for all other routes)
  const parseDefaultJson = express.json({ limit: '100kb' });
  const parseUploadJson = express.json({ limit: '2mb' });

  // Origin guard for mutating API requests
  app.use('/api', (req, res, next) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && !isAllowedOrigin(req)) {
      res.status(403).json({ error: 'Forbidden cross-origin request.' });
      return;
    }
    next();
  });

  // Static & cloud-backed uploaded media
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      maxAge: '365d',
      immutable: true,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );
  app.get('/uploads/:fileName', async (req, res) => {
    const fileName = path.basename(String(req.params.fileName || '').trim());
    const match = fileName.match(UUID_MEDIA_FILE_REGEX);
    if (!match) {
      res.status(404).send('Not Found');
      return;
    }

    const fileId = match[1].toLowerCase();
    const cached = await fetchMediaBlobFromFirestore(firebaseConfig, fileId);
    if (!cached) {
      res.status(404).send('Not Found');
      return;
    }

    const expectedExt = MIME_TO_EXT[cached.mimeType];
    const targetPath = path.resolve(UPLOAD_DIR, `${fileId}.${expectedExt}`);
    if (targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      try {
        fs.writeFileSync(targetPath, cached.buffer);
      } catch {
        // Ignore ephemeral disk write errors and still serve binary
      }
    }

    res.setHeader('Content-Type', cached.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(cached.buffer);
  });
  app.get('/uploads/*', (_req, res) => {
    res.status(404).send('Not Found');
  });

  // Admin-only authenticated image upload endpoint (2 MB limit + rate-limited + magic-byte checked)
  app.post('/api/media/upload', parseUploadJson, async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkWindowRateLimit(apiRateStore, `media:${clientIp}`, API_RATE_MAX, API_RATE_WINDOW_MS)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
        return;
      }

      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
        return;
      }

      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      const { mimeType, base64Data } = req.body as {
        mimeType?: string;
        base64Data?: string;
      };

      if (!mimeType || !MIME_TO_EXT[mimeType]) {
        res.status(400).json({ error: 'Invalid image type. Allowed: PNG, JPEG, WEBP, GIF.' });
        return;
      }

      if (!base64Data || typeof base64Data !== 'string') {
        res.status(400).json({ error: 'Missing image data.' });
        return;
      }

      const buffer = Buffer.from(base64Data, 'base64');
      if (buffer.length === 0 || buffer.length > 680 * 1024) {
        res.status(400).json({
          error: 'Compressed image file must be between 1 byte and 680 KB for cloud persistence.',
        });
        return;
      }

      if (!isValidImageSignature(buffer, mimeType)) {
        res.status(400).json({ error: 'File contents do not match the declared image format.' });
        return;
      }

      const idToken = String(req.headers.authorization || '').slice(7).trim();
      const normalizedBase64 = buffer.toString('base64');
      if (normalizedBase64.length > 950000) {
        res.status(400).json({ error: 'Encoded image exceeds 950 KB limit.' });
        return;
      }

      const ext = MIME_TO_EXT[mimeType];
      const fileUuid = crypto.randomUUID();
      const safeFileName = `${fileUuid}.${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, safeFileName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }

      const persisted = await persistMediaBlobToFirestore(
        firebaseConfig,
        idToken,
        fileUuid,
        adminUid,
        mimeType,
        normalizedBase64,
        buffer.length
      );
      if (!persisted) {
        res.status(502).json({ error: 'Failed to persist uploaded image in cloud storage.' });
        return;
      }

      try {
        fs.writeFileSync(targetPath, buffer);
      } catch {
        // Cloud persistence already succeeded in Firestore public_media
      }
      res.json({
        url: `/uploads/${safeFileName}`,
        mimeType,
        sizeBytes: buffer.length,
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ error: 'Failed to process image upload.' });
    }
  });

  // Strict 100 KB JSON body parser for remaining /api routes
  app.use('/api', parseDefaultJson);

  // Public lead capture endpoint -> forwards validated leads exclusively to Supabase
  app.post('/api/leads', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkWindowRateLimit(leadRateStore, `lead:${clientIp}`, LEAD_RATE_MAX, LEAD_RATE_WINDOW_MS)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
        return;
      }

      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Invalid JSON request payload.' });
        return;
      }

      const body = req.body;
      const stripCtrl = (val: string) => val.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
      const name = typeof body.name === 'string' ? stripCtrl(body.name).slice(0, 120) : '';
      const email =
        typeof body.email === 'string' ? stripCtrl(body.email).toLowerCase().slice(0, 200) : '';
      const phone = typeof body.phone === 'string' ? stripCtrl(body.phone).slice(0, 25) : '';
      const course = typeof body.course === 'string' ? stripCtrl(body.course).slice(0, 120) : '';
      const city =
        typeof body.city === 'string' && stripCtrl(body.city)
          ? stripCtrl(body.city).slice(0, 100)
          : 'Not specified';
      const message =
        typeof body.message === 'string' ? stripCtrl(body.message).slice(0, 1000) : '';
      const websiteSource =
        typeof body.website_source === 'string' && stripCtrl(body.website_source)
          ? stripCtrl(body.website_source).slice(0, 150)
          : 'Online Uttaranchal University';

      if (name.length < 2 || !/[a-zA-Z]/.test(name)) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15 || /(\d)\1{7,}/.test(digits)) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }
      if (course.length < 2) {
        res.status(400).json({ error: 'Please select a course.' });
        return;
      }

      const dedupKey = `${email}|${digits}|${course.toLowerCase()}`;
      if (isDuplicateLeadSubmission(dedupKey)) {
        res.status(409).json({
          error:
            'You have already submitted an enquiry for this program recently. Our admission counsellor will reach out shortly.',
        });
        return;
      }

      if (!SUPABASE_API_KEY) {
        res.status(500).json({ error: 'Lead storage service is not configured.' });
        return;
      }

      const endpoint = getSupabaseTableEndpoint();
      const supaResp = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_API_KEY,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          course,
          city,
          message,
          website_source: websiteSource,
        }),
      });

      if (!supaResp.ok) {
        const errText = await supaResp.text().catch(() => '');
        console.error('Supabase lead insert error:', supaResp.status, errText);
        res.status(502).json({
          error: 'Could not save your enquiry right now. Please try again shortly.',
        });
        return;
      }

      markLeadSubmitted(dedupKey);
      res.status(201).json({ saved: true });
    } catch (error) {
      console.error('Lead submission error:', error);
      res.status(500).json({ error: 'Failed to submit enquiry.' });
    }
  });

  // Admin-only authenticated endpoint to inspect Supabase leads
  app.get('/api/admin/leads', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkWindowRateLimit(apiRateStore, `admin:${clientIp}`, API_RATE_MAX, API_RATE_WINDOW_MS)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
        return;
      }

      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
        return;
      }

      if (!SUPABASE_SERVICE_ROLE_KEY) {
        res.json({ configured: false, leads: [] });
        return;
      }

      const endpoint = `${getSupabaseTableEndpoint()}?select=*&order=created_at.desc&limit=500`;
      const supaResp = await fetchWithTimeout(endpoint, {
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        },
      });
      if (!supaResp.ok) {
        res.status(502).json({ error: 'Failed to read leads from Supabase.' });
        return;
      }
      const rows = (await supaResp.json()) as Array<Record<string, unknown>>;
      res.json({ configured: true, leads: rows });
    } catch (error) {
      console.error('Admin leads fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch Supabase leads.' });
    }
  });

  // Admin-only authenticated endpoint to delete a lead in Supabase
  app.delete('/api/admin/leads/:id', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkWindowRateLimit(apiRateStore, `admin:${clientIp}`, API_RATE_MAX, API_RATE_WINDOW_MS)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
        return;
      }

      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
        return;
      }

      if (!SUPABASE_SERVICE_ROLE_KEY) {
        res.status(501).json({
          error: 'SUPABASE_SERVICE_ROLE_KEY is not configured on the server.',
        });
        return;
      }

      const rawId = String(req.params.id || '').trim();
      if (!/^[a-zA-Z0-9-]+$/.test(rawId)) {
        res.status(400).json({ error: 'Invalid lead ID.' });
        return;
      }

      const endpoint = `${getSupabaseTableEndpoint()}?id=eq.${encodeURIComponent(rawId)}`;
      const supaResp = await fetchWithTimeout(endpoint, {
        method: 'DELETE',
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        },
      });
      if (!supaResp.ok) {
        res.status(502).json({ error: 'Failed to delete lead from Supabase.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      console.error('Admin lead delete error:', error);
      res.status(500).json({ error: 'Failed to delete lead.' });
    }
  });

  // Admin-only delete uploaded file endpoint
  app.delete('/api/media/file', async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      if (!checkWindowRateLimit(apiRateStore, `media:${clientIp}`, API_RATE_MAX, API_RATE_WINDOW_MS)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes.' });
        return;
      }

      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
        return;
      }

      if (!isPlainObject(req.body)) {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      const { url } = req.body as { url?: string };
      if (!url || typeof url !== 'string' || !url.startsWith('/uploads/')) {
        res.status(400).json({ error: 'Not a local uploaded file URL.' });
        return;
      }

      const fileName = path.basename(url);
      const match = fileName.match(UUID_MEDIA_FILE_REGEX);
      if (!match) {
        res.status(400).json({ error: 'Invalid media filename.' });
        return;
      }

      const targetPath = path.resolve(UPLOAD_DIR, fileName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid file path.' });
        return;
      }

      if (fs.existsSync(targetPath)) {
        fs.unlinkSync(targetPath);
      }

      const idToken = String(req.headers.authorization || '').slice(7).trim();
      await deleteMediaBlobFromFirestore(firebaseConfig, idToken, match[1].toLowerCase());

      res.json({ deleted: true });
    } catch (error) {
      console.error('Delete upload error:', error);
      res.status(500).json({ error: 'Failed to remove uploaded file.' });
    }
  });

  // Return clean JSON 400/413 for malformed JSON or oversized JSON bodies
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const errObj = err as { type?: string; status?: number } | null;
    if (errObj?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    if (errObj?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }
    next(err);
  });

  // Explicit 404 for unknown API endpoints
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Dynamic XML Sitemap from Firestore published blogs & categories
  app.get('/sitemap.xml', async (req, res) => {
    const origin = getSafeOrigin(req);
    const { blogs, categories } = await fetchPublishedFromFirestoreRest(firebaseConfig);

    const programSlugs = ['mba', 'mca', 'bba', 'bca', 'ba'];
    const urlEntries = [
      `  <url>\n    <loc>${escapeXml(`${origin}/`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
      ...programSlugs.map(
        (slug) =>
          `  <url>\n    <loc>${escapeXml(`${origin}/programs/${slug}/`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>`
      ),
      `  <url>\n    <loc>${escapeXml(`${origin}/blogs/`)}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.9</priority>\n  </url>`,
      ...categories.map(
        (catSlug) =>
          `  <url>\n    <loc>${escapeXml(`${origin}/blogs/category/${catSlug}/`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`
      ),
      ...blogs.map(
        (post) =>
          `  <url>\n    <loc>${escapeXml(`${origin}/blogs/${post.slug}/`)}</loc>\n${post.publishedAt ? `    <lastmod>${escapeXml(post.publishedAt)}</lastmod>\n` : ''}    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
      ),
    ];

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries.join('\n')}\n</urlset>\n`
    );
  });

  // Dynamic robots.txt from Firestore settings/site (with absolute Sitemap URL resolution)
  app.get('/robots.txt', async (req, res) => {
    const origin = getSafeOrigin(req);
    let robotsText = `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap.xml\n`;
    try {
      const dbId = configIdOrDefault(firebaseConfig.firestoreDatabaseId);
      const settingsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents/settings/site`;
      const resp = await fetchWithTimeout(settingsUrl);
      if (resp.ok) {
        const data = (await resp.json()) as {
          fields?: { robotsTxt?: { stringValue?: string } };
        };
        if (data.fields?.robotsTxt?.stringValue) {
          robotsText = data.fields.robotsTxt.stringValue.replace(
            /^Sitemap:\s*\/sitemap\.xml\s*$/gim,
            `Sitemap: ${origin}/sitemap.xml`
          );
        }
      }
    } catch {
      // Fallback to default
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(robotsText);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(
      express.static(distDir, {
        etag: true,
        lastModified: true,
        index: false,
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('/index.html')) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else if (
            normalized.includes('/assets/') &&
            /\.(js|css|woff2?)$/i.test(normalized) &&
            !normalized.includes('/assets/images/')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|png|jpe?g|gif|svg|ico)$/i.test(normalized)) {
            res.setHeader('Cache-Control', 'public, max-age=2592000');
          }
        },
      })
    );
    app.get(['/assets/*', '/src/assets/*'], (_req, res) => {
      res.status(404).send('Not Found');
    });
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
