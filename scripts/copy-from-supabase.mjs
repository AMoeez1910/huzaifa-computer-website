import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrate } from "drizzle-orm/node-sqlite/migrator";
import { products, settings } from "../schemas/tables.ts";

const { DATA_DIR, PHOTOS_DIR, SUPABASE_URL, SUPABASE_KEY } = process.env;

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

const toText = (description) =>
  typeof description === "object" && description
    ? JSON.stringify(description)
    : (description ?? "");

const toProduct = async (kind, row) => {
  const photos = new Set([row.main_image, ...(row.images ?? [])]);
  photos.delete(null);
  photos.delete("");
  return {
    id: String(row.id),
    kind,
    name: row.name,
    brand: row.brand,
    category: row.category,
    price: row.price,
    discount: row.discount ?? 0,
    description: toText(row.description),
    photos: await Promise.all([...photos].map(copyPhoto)),
    isActive: Boolean(row.is_active),
    soldOut: Boolean(row.sold_out),
    type: row.type,
    function: row.function,
    usage: row.usage ?? [],
    isNew: Boolean(row.is_new),
    isFeatured: Boolean(row.is_featured),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
};

await mkdir(DATA_DIR, { recursive: true });
await mkdir(PHOTOS_DIR, { recursive: true });
const file = join(DATA_DIR, "shop.db");
await rm(file, { force: true });
const db = drizzle(file);
migrate(db, { migrationsFolder: "migrations" });

for (const kind of ["printers", "accessories"]) {
  const rows = await read(kind);
  for (const row of rows) {
    db.insert(products)
      .values(await toProduct(kind, row))
      .run();
  }
  console.log(`${rows.length} ${kind}`);
}

const saved = await read("site_settings");
for (const { key, value } of saved) {
  db.insert(settings).values({ key, value }).run();
}
console.log(`${saved.length} settings`);
