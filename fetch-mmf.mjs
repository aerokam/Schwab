// Usage: node --env-file=<path to .env> fetch-mmf.mjs [--dry]
// Env: CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { parseMmf } from './parseMmf.mjs';

const R2_KEY = 'misc/SchwabMmfYields.csv';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const res = await fetch('https://www.schwab.com/money-market-funds', { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' } });
const html = await res.text();
if (!res.ok || html.length < 50000) throw new Error(`Blocked/unexpected: HTTP ${res.status}, ${html.length} chars`);
const rows = parseMmf(html);
if (rows.length < 15) throw new Error(`Parsed only ${rows.length} funds; layout may have changed`);

const q = v => /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
const iso = d => { const [m, dd, y] = d.split('/'); return `${y}-${m.padStart(2, '0')}-${dd.padStart(2, '0')}`; };
const minNum = v => { const n = parseFloat(v.replace(/[$,*]/g, '')); return Number.isNaN(n) ? 0 : n; }; // "$0*" -> 0, "No minimum" -> 0
const header = ['Ticker', '7-Day Yield', 'As Of', 'Fund', 'Yield Type', 'Category', 'Min Initial Investment', 'Eligible Investors'];
const csv = [header, ...rows.map(r => [r.ticker, r.yield.toFixed(4), iso(r.asOf), r.fund, r.yieldType, r.category, String(minNum(r.minInvest)), r.eligible])]
  .map(r => r.map(q).join(',')).join('\n') + '\n';
console.error(`Parsed ${rows.length} funds, as of ${rows[0].asOf}`);
if (process.argv.includes('--dry')) { process.stdout.write(csv); process.exit(0); }

const { CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
if (!CLOUDFLARE_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET)
  throw new Error('R2 credentials not set (CLOUDFLARE_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET)');
const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
});
await s3.send(new PutObjectCommand({ Bucket: R2_BUCKET, Key: R2_KEY, Body: csv, ContentType: 'text/csv' }));
console.error(`Wrote ${rows.length} rows → R2 bucket "${R2_BUCKET}", key "${R2_KEY}"`);
