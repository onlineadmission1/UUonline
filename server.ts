import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
const UPLOAD_DIR = path.resolve(ROOT_DIR, 'public', 'uploads');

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
const LEAD_DEDUP_WINDOW_MS = 10 * 60 * 1000;
const leadRateStore = new Map<string, { count: number; resetAt: number }>();
const leadDedupStore = new Map<string, number>();

function checkLeadRateLimit(ip: string): boolean {
  const now = Date.now();
  if (leadRateStore.size > 5000) {
    for (const [key, val] of leadRateStore.entries()) {
      if (val.resetAt <= now) leadRateStore.delete(key);
    }
  }
  const entry = leadRateStore.get(ip);
  if (!entry || entry.resetAt <= now) {
    leadRateStore.set(ip, { count: 1, resetAt: now + LEAD_RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= LEAD_RATE_MAX) {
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
  if (expiresAt && expiresAt > now) {
    return true;
  }
  return false;
}

function markLeadSubmitted(key: string): void {
  leadDedupStore.set(key, Date.now() + LEAD_DEDUP_WINDOW_MS);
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

  const lookupRes = await fetch(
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
  const adminRes = await fetch(adminDocUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!adminRes.ok) return null;

  return user.localId;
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
    : 'www.onlineuu.in';
  return `${proto}://${safeHost}`;
}

async function fetchPublishedFromFirestoreRest(config: FirebaseConfig) {
  const dbId = configIdOrDefault(config.firestoreDatabaseId);
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(dbId)}/documents:runQuery`;

  const [blogsRes, catsRes] = await Promise.all([
    fetch(baseUrl, {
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
          limit: 1000,
        },
      }),
    }).catch(() => null),
    fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'categories' }],
          limit: 500,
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

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  const firebaseConfig = loadFirebaseConfig();

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    if (proto === 'https' || req.secure) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use(express.json({ limit: '7mb' }));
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

  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );
  app.get('/uploads/*', (_req, res) => {
    res.status(404).send('Not Found');
  });

  // Public lead capture endpoint -> forwards validated leads exclusively to Supabase
  app.post('/api/leads', async (req, res) => {
    try {
      const clientIp =
        String(req.headers['x-forwarded-for'] || req.ip || 'unknown')
          .split(',')[0]
          .trim() || 'unknown';
      if (!checkLeadRateLimit(clientIp)) {
        res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
        return;
      }

      const body = (req.body || {}) as Record<string, unknown>;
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
      const supaResp = await fetch(endpoint, {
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

  // Admin-only authenticated endpoint to inspect Supabase leads (uses optional server-side service role key)
  app.get('/api/admin/leads', async (req, res) => {
    try {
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
      const supaResp = await fetch(endpoint, {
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
      const supaResp = await fetch(endpoint, {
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

  // Admin-only authenticated image upload endpoint with magic-byte verification
  app.post('/api/media/upload', async (req, res) => {
    try {
      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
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
      if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'Image file must be between 1 byte and 5 MB.' });
        return;
      }

      if (!isValidImageSignature(buffer, mimeType)) {
        res.status(400).json({ error: 'File contents do not match the declared image format.' });
        return;
      }

      const ext = MIME_TO_EXT[mimeType];
      const safeFileName = `${crypto.randomUUID()}.${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, safeFileName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }

      fs.writeFileSync(targetPath, buffer);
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

  // Admin-only delete uploaded file endpoint
  app.delete('/api/media/file', async (req, res) => {
    try {
      const adminUid = await verifyAdminBearerToken(req.headers.authorization, firebaseConfig);
      if (!adminUid) {
        res.status(401).json({ error: 'Unauthorized: verified administrator authentication required.' });
        return;
      }

      const { url } = (req.body || {}) as { url?: string };
      if (!url || typeof url !== 'string' || !url.startsWith('/uploads/')) {
        res.status(400).json({ error: 'Not a local uploaded file URL.' });
        return;
      }

      const fileName = path.basename(url);
      if (!/^[0-9a-f-]{36}\.(png|jpg|webp|gif)$/i.test(fileName)) {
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
      res.json({ deleted: true });
    } catch (error) {
      console.error('Delete upload error:', error);
      res.status(500).json({ error: 'Failed to remove uploaded file.' });
    }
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
    res.setHeader('Cache-Control', 'no-store');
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
      const resp = await fetch(settingsUrl);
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
    res.setHeader('Cache-Control', 'no-store');
    res.send(robotsText);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get(['/assets/*', '/src/assets/*'], (_req, res) => {
      res.status(404).send('Not Found');
    });
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();

