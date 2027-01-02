import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { TABLES } from "../constants/database.ts";

const { DATA_DIR, PHOTOS_DIR, SUPABASE_URL, SUPABASE_KEY } = process.env;
const OWN_COLUMNS = ["id", "created_at", "updated_at"];

const read = async (table) => {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw new Error(`${table}: ${await response.text()}`);
  return response.json();
};

const copyPhoto = async (url) => {
  const name = decodeURIComponent(url)
    .split("/")
    .at(-1)
    .replace(/[^\w.-]/g, "-");
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  await writeFile(
    join(PHOTOS_DIR, name),
    Buffer.from(await response.arrayBuffer()),
  );
  return `/photos/${name}`;
};

await mkdir(DATA_DIR, { recursive: true });
await mkdir(PHOTOS_DIR, { recursive: true });
const file = join(DATA_DIR, "shop.db");
await rm(file, { force: true });
const db = new DatabaseSync(file);
db.exec(TABLES);

for (const kind of ["printers", "accessories"]) {
  const rows = await read(kind);
  for (const row of rows) {
    const values = Object.fromEntries(
      Object.entries(row).filter(([key]) => !OWN_COLUMNS.includes(key)),
    );
    values.main_image &&= await copyPhoto(values.main_image);
    values.images = await Promise.all((values.images ?? []).map(copyPhoto));
    db.prepare("insert into products values (?, ?, ?, ?, ?)").run(
      kind,
      String(row.id),
      row.created_at,
      row.updated_at,
      JSON.stringify(values),
    );
  }
  console.log(`${rows.length} ${kind}`);
}

const settings = await read("site_settings");
for (const { key, value } of settings) {
  db.prepare("insert into settings values (?, ?)").run(
    key,
    JSON.stringify(value),
  );
}
console.log(`${settings.length} settings`);
