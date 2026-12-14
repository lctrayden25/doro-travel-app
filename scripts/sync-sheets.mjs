import fs from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const ROUTES_CSV_URL = process.env.GOOGLE_SHEET_ROUTES_CSV_URL;
const NODES_CSV_URL = process.env.GOOGLE_SHEET_NODES_CSV_URL;
const OUTPUT_DIR = path.join(process.cwd(), 'data');

async function fetchCsv(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`抓取失敗 (${res.status}): ${url}`);
  const text = await res.text();
  return parse(text, { columns: true, skip_empty_lines: true, trim: true });
}

async function sync() {
  if (!ROUTES_CSV_URL || !NODES_CSV_URL) {
    throw new Error('請確認 .env.local 已設定 GOOGLE_SHEET_ROUTES_CSV_URL 與 GOOGLE_SHEET_NODES_CSV_URL');
  }

  const [nodeRows, routeRows] = await Promise.all([
    fetchCsv(NODES_CSV_URL),
    fetchCsv(ROUTES_CSV_URL),
  ]);

  // 1. 整理 nodes.json（以 code 為 key 的物件）
  const nodesMap = {};
  for (const row of nodeRows) {
    if (!row.code) continue;
    const code = row.code.toUpperCase();
    nodesMap[code] = {
      code,
      nameZh: row.name_zh,
      nameEn: row.name_en,
      slug: row.slug.toLowerCase(),
      country: row.country.toLowerCase(),
      city: row.city.toLowerCase(),
      currency: (row.currency || 'JPY').toUpperCase(),
    };
  }

  // 2. 整理 routes.json（維持你原本的清洗邏輯）
  const routes = routeRows
    .filter((r) => r.route_id && r.origin && r.dest)
    .map((r) => ({
      route_id: r.route_id,
      origin: r.origin.toUpperCase(),
      dest: r.dest.toUpperCase(),
      mode_name: r.mode_name,
      ride_mins: Number(r.ride_mins) || 0,
      buffer_mins: Number(r.buffer_mins) || 0,
      transfers: Number(r.transfers) || 0,
      adult_fare: Number(r.adult_fare) || 0,
      child_fare: Number(r.child_fare) || 0,
      is_charter: String(r.is_charter).trim().toUpperCase() === 'TRUE',
      max_pax: Number(r.max_pax) || 1,
      max_luggage: Number(r.max_luggage) || 2,
      luggage_score: Number(r.luggage_score) || 3,
      notes: r.notes || '',
      affiliate_url: r.affiliate_url || '',
    }));

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(OUTPUT_DIR, 'nodes.json'), JSON.stringify(nodesMap, null, 2)),
    fs.writeFile(path.join(OUTPUT_DIR, 'routes.json'), JSON.stringify(routes, null, 2)),
  ]);

  console.log(`✅ 同步完成：${Object.keys(nodesMap).length} 個節點，${routes.length} 條路線`);
}

sync().catch((err) => {
  console.error(err);
  process.exit(1);
});