#!/usr/bin/env node
/**
 * Automated production website health, performance, SSL, asset, and security monitor.
 * Usage: node scripts/monitor.mjs --url https://uuadmission.online [--json-out report.json]
 */

import fs from 'node:fs';
import tls from 'node:tls';

const args = process.argv.slice(2);
function getArg(name, fallback = '') {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const rawTarget = (getArg('--url') || process.env.MONITOR_TARGET_URL || 'https://uuadmission.online').replace(
  /\/+$/,
  ''
);
const jsonOutPath = getArg('--json-out');
const REQUEST_TIMEOUT_MS = Number(process.env.MONITOR_TIMEOUT_MS || 25000);
const WARM_THRESHOLD_MS = Number(process.env.MONITOR_WARM_THRESHOLD_MS || 3000);

const issues = [];
const warnings = [];
const report = {
  target: rawTarget,
  checkedAt: new Date().toISOString(),
  coldOrInitialLatencyMs: null,
  warmLatencyMs: null,
  routes: [],
  healthDeep: null,
  securityHeaders: {},
  ssl: null,
  assetsChecked: 0,
  brokenAssets: [],
  sitemapUrlsChecked: 0,
  brokenSitemapUrls: [],
};

async function timedFetch(url, options = {}) {
  const start = performance.now();
  const resp = await fetch(url, {
    ...options,
    redirect: 'follow',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      'User-Agent': 'UUonline-HealthMonitor/1.0',
      ...(options.headers || {}),
    },
  });
  const text = await resp.text();
  const elapsedMs = Math.round(performance.now() - start);
  return { resp, text, elapsedMs };
}

async function checkTlsCertificate(targetUrl) {
  const parsed = new URL(targetUrl);
  if (parsed.protocol !== 'https:') {
    return { skipped: true, reason: 'Target does not use HTTPS' };
  }
  const host = parsed.hostname;
  const port = Number(parsed.port || 443);

  return new Promise((resolve) => {
    const socket = tls.connect(
      { host, port, servername: host, rejectUnauthorized: true, timeout: 10000 },
      () => {
        const cert = socket.getPeerCertificate();
        socket.end();
        if (!cert || !cert.valid_to) {
          resolve({ valid: false, error: 'No peer certificate presented' });
          return;
        }
        const expiresAt = new Date(cert.valid_to);
        const daysRemaining = Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        resolve({
          valid: daysRemaining > 0,
          subject: cert.subject?.CN || host,
          issuer: cert.issuer?.O || cert.issuer?.CN || 'Unknown',
          validTo: expiresAt.toISOString(),
          daysRemaining,
        });
      }
    );
    socket.on('error', (err) => {
      resolve({ valid: false, error: err.message });
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ valid: false, error: 'TLS handshake timeout' });
    });
  });
}

function extractAssetPaths(html) {
  const paths = new Set();
  const attrRegex = /(?:src|href)=["']([^"'#]+)["']/gi;
  let match;
  while ((match = attrRegex.exec(html)) !== null) {
    const val = match[1].trim();
    if (
      val.startsWith('/assets/') ||
      val.startsWith('/src/assets/') ||
      (val.startsWith('/') && /\.(js|css|webp|png|jpe?g|svg|ico)$/i.test(val))
    ) {
      paths.add(val);
    }
  }
  return Array.from(paths);
}

async function run() {
  console.log(`=== UUonline Health Monitor ===\nTarget: ${rawTarget}\nTime:   ${report.checkedAt}\n`);

  // 1. Initial & warm homepage check (distinguishes Render cold-start from warm latency)
  let homeHtml = '';
  try {
    const first = await timedFetch(`${rawTarget}/`);
    report.coldOrInitialLatencyMs = first.elapsedMs;
    if (first.resp.status !== 200) {
      issues.push(`GET / returned HTTP ${first.resp.status}`);
    }

    const warm = await timedFetch(`${rawTarget}/`);
    report.warmLatencyMs = warm.elapsedMs;
    homeHtml = warm.text;

    if (warm.resp.status !== 200) {
      issues.push(`Warm GET / returned HTTP ${warm.resp.status}`);
    }
    if (warm.elapsedMs > WARM_THRESHOLD_MS) {
      warnings.push(`Warm homepage response took ${warm.elapsedMs}ms (> ${WARM_THRESHOLD_MS}ms threshold).`);
    }

    // Security headers audit on homepage
    const h = warm.resp.headers;
    const expectedHeaders = [
      'x-content-type-options',
      'referrer-policy',
      'content-security-policy',
      'cross-origin-opener-policy',
    ];
    if (rawTarget.startsWith('https://')) {
      expectedHeaders.push('strict-transport-security');
    }
    for (const hdr of expectedHeaders) {
      const value = h.get(hdr);
      report.securityHeaders[hdr] = Boolean(value);
      if (!value) {
        issues.push(`Missing security header on /: ${hdr}`);
      }
    }

    report.routes.push({ path: '/', status: warm.resp.status, ms: warm.elapsedMs });
  } catch (err) {
    issues.push(`Homepage unreachable: ${err instanceof Error ? err.message : String(err)}`);
  }

  // 2. Critical routes check
  const criticalPaths = ['/healthz', '/programs/mba/', '/blogs/', '/sitemap.xml', '/robots.txt'];
  for (const routePath of criticalPaths) {
    try {
      const { resp, text, elapsedMs } = await timedFetch(`${rawTarget}${routePath}`);
      report.routes.push({ path: routePath, status: resp.status, ms: elapsedMs });
      if (resp.status !== 200) {
        issues.push(`Route ${routePath} returned HTTP ${resp.status}`);
      }
      if (routePath === '/sitemap.xml' && resp.status === 200) {
        const locs = Array.from(text.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
        for (const locUrl of locs.slice(0, 20)) {
          try {
            const parsedLoc = new URL(locUrl);
            const checkUrl = `${rawTarget}${parsedLoc.pathname}${parsedLoc.search}`;
            const check = await timedFetch(checkUrl, { method: 'HEAD' });
            report.sitemapUrlsChecked += 1;
            if (check.resp.status >= 400) {
              report.brokenSitemapUrls.push({ url: checkUrl, status: check.resp.status });
              issues.push(`Sitemap URL ${checkUrl} returned HTTP ${check.resp.status}`);
            }
          } catch (err) {
            issues.push(`Invalid or unreachable sitemap URL ${locUrl}: ${err.message}`);
          }
        }
      }
    } catch (err) {
      issues.push(`Route ${routePath} failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 3. Deep API health check (Firestore & Supabase connectivity)
  try {
    const { resp, text, elapsedMs } = await timedFetch(`${rawTarget}/api/health?deep=1`);
    const parsed = JSON.parse(text);
    report.healthDeep = { status: resp.status, latencyMs: elapsedMs, body: parsed };
    if (resp.status !== 200 || parsed.status !== 'ok') {
      issues.push(`/api/health?deep=1 degraded (HTTP ${resp.status}): ${JSON.stringify(parsed.checks || parsed)}`);
    }
  } catch (err) {
    issues.push(`/api/health?deep=1 failed: ${err instanceof Error ? err.message : String(err)}`);
  }

  // 4. Static assets check extracted from homepage HTML
  if (homeHtml) {
    const assetPaths = extractAssetPaths(homeHtml);
    for (const assetPath of assetPaths) {
      try {
        const check = await timedFetch(`${rawTarget}${assetPath}`, { method: 'HEAD' });
        report.assetsChecked += 1;
        if (check.resp.status >= 400) {
          report.brokenAssets.push({ path: assetPath, status: check.resp.status });
          issues.push(`Broken homepage asset ${assetPath} (HTTP ${check.resp.status})`);
        }
      } catch (err) {
        report.brokenAssets.push({ path: assetPath, error: err.message });
        issues.push(`Failed fetching asset ${assetPath}: ${err.message}`);
      }
    }
  }

  // 5. SSL Certificate check
  report.ssl = await checkTlsCertificate(rawTarget);
  if (report.ssl && !report.ssl.skipped) {
    if (!report.ssl.valid) {
      issues.push(`SSL certificate invalid: ${report.ssl.error || 'expired'}`);
    } else if (report.ssl.daysRemaining < 14) {
      warnings.push(`SSL certificate expires in ${report.ssl.daysRemaining} days.`);
    }
  }

  // Output summary
  console.log('Route Checks:');
  for (const r of report.routes) {
    console.log(`  ${r.path.padEnd(20)} HTTP ${r.status} (${r.ms}ms)`);
  }
  console.log(
    `\nLatency: initial=${report.coldOrInitialLatencyMs ?? 'N/A'}ms, warm=${report.warmLatencyMs ?? 'N/A'}ms`
  );
  console.log(`Assets Checked: ${report.assetsChecked} (broken: ${report.brokenAssets.length})`);
  console.log(`Sitemap URLs Checked: ${report.sitemapUrlsChecked} (broken: ${report.brokenSitemapUrls.length})`);
  console.log(`Deep Health Check: ${JSON.stringify(report.healthDeep)}`);
  console.log(`SSL Check: ${JSON.stringify(report.ssl)}`);

  if (warnings.length > 0) {
    console.log('\nWarnings:');
    for (const w of warnings) console.log(`  - ${w}`);
  }
  if (issues.length > 0) {
    console.error('\nFAILURES DETECTED:');
    for (const i of issues) console.error(`  - ${i}`);
  } else {
    console.log('\nAll availability, API, asset, SSL, and security header checks PASSED.');
  }

  if (jsonOutPath) {
    fs.writeFileSync(jsonOutPath, JSON.stringify({ ...report, warnings, issues }, null, 2));
  }

  if (issues.length > 0) {
    process.exitCode = 1;
  }
}

run();
