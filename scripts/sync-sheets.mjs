import fs from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const CSV_URL = process.env.GOOGLE_SHEET_ROUTES_CSV_URL;
const OUTPUT_DIR = path.join(process.cwd(), 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'routes.json');

if (!CSV_URL) {
  console.error('❌ 錯誤：請在 .env.local 中設定 GOOGLE_SHEET_ROUTES_CSV_URL');
  process.exit(1);
}

const parseBoolean = (val) =>
  typeof val === 'boolean' ? val : String(val).trim().toUpperCase() === 'TRUE';

const parseNumber = (val, fallback = 0) => {
  const num = Number(String(val).replace(/,/g, '').trim());
  return Number.isNaN(num) ? fallback : num;
};

async function syncRoutes() {
  console.log('🔄 正在從 Google Sheets 下載路線資料...');
  const response = await fetch(CSV_URL);
  if (!response.ok) throw new Error(`HTTP 錯誤！狀態碼: ${response.status}`);

  const csvText = await response.text();
  const records = parse(csvText, { columns: true, skip_empty_lines: true, trim: true });

  const formattedRoutes = records
    .filter((row) => row.route_id && row.origin && row.dest)
    .map((row) => ({
      route_id: row.route_id,
      origin: row.origin.toUpperCase(),
      dest: row.dest.toUpperCase(),
      mode_name: row.mode_name,
      ride_mins: parseNumber(row.ride_mins),
      buffer_mins: parseNumber(row.buffer_mins),
      transfers: parseNumber(row.transfers),
      adult_fare: parseNumber(row.adult_fare),
      child_fare: parseNumber(row.child_fare),
      is_charter: parseBoolean(row.is_charter),
      max_pax: parseNumber(row.max_pax, 1),
      max_luggage: parseNumber(row.max_luggage, 2),
      luggage_score: parseNumber(row.luggage_score, 3),
      notes: row.notes || '',
      affiliate_url: row.affiliate_url || '',
      fare_source: String(row.fare_source ?? '').trim(),
      fare_checked_on: String(row.fare_checked_on ?? '').trim(),
    }));

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(formattedRoutes, null, 2), 'utf-8');
  console.log(`✅ 同步成功！共轉換 ${formattedRoutes.length} 筆路線資料 -> ${OUTPUT_FILE}`);
}

syncRoutes().catch((err) => {
  console.error('❌ 同步失敗：', err);
  process.exit(1);
});