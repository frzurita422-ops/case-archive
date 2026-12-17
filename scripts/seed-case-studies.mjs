/**
 * One-shot migration script:
 * 1. Uploads all 740 Case Studies from `public/library/` into Supabase `public.case_studies`
 *    using SUPABASE_SECRET_KEY (server-side, bypasses RLS cleanly).
 * 2. Verifies exact row count (>= 740) in Supabase.
 * 3. Removes all static JSON files in `public/library/` (both the 740 Case Studies
 *    and the 116 non-case-study files: Slide Decks, Career Paths, Social Feeds, CueDecks)
 *    plus the temporary seed manifest.
 *
 * Usage:
 *   node scripts/seed-case-studies.mjs
 *   (or with --keep-files to keep public/library/ intact)
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const REPO_ROOT = process.cwd();
const ENV_PATH = path.join(REPO_ROOT, '.env.local');
const MANIFEST_PATH = path.join(REPO_ROOT, 'scripts', 'case-studies-seed-manifest.json');
const PUBLIC_LIB_DIR = path.join(REPO_ROOT, 'public', 'library');
const KEEP_FILES = process.argv.includes('--keep-files');

// Load .env.local manually (zero extra dotenv dependency required)
if (fs.existsSync(ENV_PATH)) {
  const lines = fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const k = trimmed.slice(0, eqIdx).trim();
    const v = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[k]) process.env[k] = v;
  }
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SECRET_KEY) {
  console.error(
    '\n❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local.\n' +
      '   Copy your Secret Key from:\n' +
      '   https://supabase.com/dashboard/project/ywjspfayscbtystkgdxd/settings/api-keys\n' +
      '   and paste it into .env.local as SUPABASE_SECRET_KEY=sb_secret_...\n'
  );
  process.exit(1);
}

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error('❌ Seed manifest not found at', MANIFEST_PATH);
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
console.log(`📦 Loaded ${manifest.length} Case Studies from manifest.`);

const supabase = createClient(SUPABASE_URL, SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const BATCH_SIZE = 15;
let uploaded = 0;

for (let i = 0; i < manifest.length; i += BATCH_SIZE) {
  const slice = manifest.slice(i, i + BATCH_SIZE);
  const rows = slice.map((it) => {
    const fullPath = path.join(REPO_ROOT, 'public', it.jsonPath.replace(/^\//, ''));
    const payload = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const recordCount = Array.isArray(payload.records) ? payload.records.length : 5;
    return {
      slug: it.slug,
      title: it.title,
      subtitle: it.subtitle || '',
      category: it.category || 'General',
      level: it.level || 'Intermediate',
      emoji: it.emoji || '🔎',
      tags: Array.isArray(it.tags) ? it.tags : [],
      stats: it.stats || `${recordCount} Records`,
      estimated_time: it.estimatedTime || '',
      record_count: recordCount,
      payload,
      status: 'published',
      is_public_demo: true,
    };
  });

  const { error } = await supabase
    .from('case_studies')
    .upsert(rows, { onConflict: 'slug' });

  if (error) {
    console.error(`❌ Batch ${Math.floor(i / BATCH_SIZE) + 1} failed:`, error.message);
    process.exit(1);
  }

  uploaded += rows.length;
  process.stdout.write(`\r⬆ Uploaded ${uploaded}/${manifest.length} Case Studies…`);
}

console.log('\n✅ Upload complete! Verifying database row count…');

const { count, error: countErr } = await supabase
  .from('case_studies')
  .select('id', { count: 'exact', head: true });

if (countErr) {
  console.error('❌ Verification query failed:', countErr.message);
  process.exit(1);
}

console.log(`🗄️  Supabase public.case_studies now contains ${count} rows.`);

if ((count ?? 0) < manifest.length) {
  console.error(
    `⚠️  Expected at least ${manifest.length} rows, found ${count}. Keeping public/library/ for safety.`
  );
  process.exit(1);
}

if (!KEEP_FILES && fs.existsSync(PUBLIC_LIB_DIR)) {
  const files = fs.readdirSync(PUBLIC_LIB_DIR);
  for (const f of files) {
    fs.unlinkSync(path.join(PUBLIC_LIB_DIR, f));
  }
  fs.rmdirSync(PUBLIC_LIB_DIR);
  fs.unlinkSync(MANIFEST_PATH);
  console.log(
    `🧹 Removed ${files.length} static JSON files from public/library/ (including all non-case-study files) and cleaned up manifest.`
  );
} else {
  console.log('ℹ️  Skipped deleting public/library/ (--keep-files).');
}
