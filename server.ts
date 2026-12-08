import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface DealerKPI {
  opco: string;
  code: string;
  name: string;
  asm: string;
  districtCode: number | null;
  district: string;
  areaOffice: string;
  tso: string;
  category: string;
  scheme: string;
  dealerStatus: string;
  target: number | null;
  monthlyAvg: number | null;
  growthSlab: string | null;
  qdPayout: number | null;
  growthPct: Array<number | null>;
  growthTargets: Array<number | null>;
  growthPotential: Array<number | null>;
  monthSales: Array<number | null>;
  quarterSales: number | null;
  growthBalances: Array<number | null>;
  ppBaseShare: number | null;
  ppTargets: Array<number | null>;
  ppSales: Array<number | null>;
  ppTotal: number | null;
  ppBalances: Array<number | null>;
  ppSlab: string | null;
  ppPayouts: Array<number | null>;
  billingStatus: string | null;
  prorataTarget: number | null;
  prorataAchievement: number | null;
  mtdTotal: number | null;
  mtdPP: number | null;
  ppShare: number | null;
  weekly: Array<[number | null, number | null, number | null, number | null]>;
  promoEligible: string | null;
  promoTarget: number | null;
  promoEarlySale: number | null;
  promoExtraBalance: number | null;
  promoSaleTo7: number | null;
  promoAchievement: number | null;
  promoSlab: string | null;
  promoBaseRate: number | null;
  promoExtraRate: number | null;
  promoTotalRate: number | null;
  promoNextSlab: string | null;
  promoNextBalance: number | null;
  promoMtdSale: number | null;
  promoTargetBalance: number | null;
  promoQualification: string | null;
  promoPotential: number | null;
  promoFinal: number | null;
}

interface DealerRecord {
  k: DealerKPI;
  raw: Array<[string, string, string | number | null]>;
  ms: Array<[string, string | number | null]>;
  mst: Record<string, string | number | null>;
}

interface PortalMeta {
  title: string;
  version: string;
  workbook: string;
  snapshot: string;
  dealerCount: number;
  growthRates: number[];
  qdThresholds: number[];
  qdRates: Record<string, number[]>;
  sourceSheets: string[];
}

// Load authentic dealer workbook snapshot into memory once on startup
const dataDir = path.resolve(__dirname, 'data');
const metaPath = path.resolve(dataDir, 'portal-meta.json');
const dealersPath = path.resolve(dataDir, 'dealers.json');

const portalMeta: PortalMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
const dealersList: DealerRecord[] = JSON.parse(fs.readFileSync(dealersPath, 'utf8'));
const dealerMap = new Map<string, DealerRecord>();
for (const rec of dealersList) {
  if (rec?.k?.code) {
    dealerMap.set(String(rec.k.code).trim(), rec);
  }
}

// Precomputed scrypt hash for the public workbook access passcode (used only if DEALER_PORTAL_PASSWORD env var is not set)
const WORKBOOK_PASS_SALT = 'adani-jh-portal-v1-salt';
const WORKBOOK_PASS_DIGEST_HEX =
  'e2ac57f68bea4725cb691e305ff668f5b7bcd68869b38a2168f771f141982b96';

function verifyPasscode(submitted: string): boolean {
  const envPass = process.env.DEALER_PORTAL_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    const a = crypto.createHash('sha256').update(submitted).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  const derived = crypto.scryptSync(submitted, WORKBOOK_PASS_SALT, 32);
  const expected = Buffer.from(WORKBOOK_PASS_DIGEST_HEX, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

// Curated sample dealer codes (code, opco, district only — zero financial figures exposed pre-auth)
const SAMPLE_DEALER_CODES = ['9110033481', '9121006002', '9110033561', '9110033635']
  .map((code) => {
    const rec = dealerMap.get(code);
    if (!rec) return null;
    return {
      code: rec.k.code,
      opco: rec.k.opco,
      district: rec.k.district,
    };
  })
  .filter(Boolean);

// Server-side opaque session store (Bearer token held in client memory only)
interface SessionEntry {
  code: string;
  expiresAt: number;
}
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map<string, SessionEntry>();

// Simple per-IP rate limiter for login attempts
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 30;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_ATTEMPTS;
}

function getBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}

function getAuthenticatedSession(req: Request): SessionEntry | null {
  const token = getBearerToken(req);
  if (!token) return null;
  const entry = sessions.get(token);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return entry;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  // Public portal info (no sensitive dealer KPIs)
  app.get('/api/portal-info', (_req: Request, res: Response) => {
    res.json({
      title: portalMeta.title,
      snapshot: portalMeta.snapshot,
      dealerCount: portalMeta.dealerCount,
      sourceSheets: portalMeta.sourceSheets,
      sampleDealers: SAMPLE_DEALER_CODES,
      customPasscodeEnabled: Boolean(process.env.DEALER_PORTAL_PASSWORD?.trim()),
    });
  });

  // Dealer login — verifies dealer code & passcode server-side, returns only that dealer's record
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes and try again.' });
      return;
    }

    const body = req.body as { code?: unknown; password?: unknown } | undefined;
    const rawCode = typeof body?.code === 'string' ? body.code.trim() : '';
    const rawPassword = typeof body?.password === 'string' ? body.password : '';

    if (!rawCode || rawCode.length > 24 || !/^\d+$/.test(rawCode) || !rawPassword || rawPassword.length > 128) {
      res.status(401).json({ error: 'Invalid dealer code or password' });
      return;
    }

    const dealer = dealerMap.get(rawCode);
    const passwordOk = verifyPasscode(rawPassword);

    if (!dealer || !passwordOk) {
      res.status(401).json({ error: 'Invalid dealer code or password' });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, {
      code: dealer.k.code,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    res.json({
      token,
      dealer,
      meta: portalMeta,
    });
  });

  // Protected dealer record endpoint
  app.get('/api/dealer/me', (req: Request, res: Response) => {
    const session = getAuthenticatedSession(req);
    if (!session) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const dealer = dealerMap.get(session.code);
    if (!dealer) {
      res.status(404).json({ error: 'Dealer record not found' });
      return;
    }
    res.json({ dealer, meta: portalMeta });
  });

  // Revoke session token on logout
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = getBearerToken(req);
    if (token) {
      sessions.delete(token);
    }
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Adani JH Dealer Performance Portal running on http://0.0.0.0:${PORT} (${dealerMap.size} dealers indexed)`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
