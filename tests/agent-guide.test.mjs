import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const ROOT = new URL("../", import.meta.url);
const MAPPED_FOLDERS = [
  "components/admin",
  "components/catalog",
  "components/homepage",
  "components/layout",
  "components/shared",
  "constants",
  "hooks",
  "repositories",
  "schemas",
  "services",
  "utils",
];

const guide = await readFile(new URL("AGENTS.md", ROOT), "utf8");

test("the map in AGENTS.md names every file", async () => {
  const missing = [];
  for (const folder of MAPPED_FOLDERS) {
    for (const file of await readdir(new URL(folder, ROOT))) {
      const path = `${folder}/${file}`;
      const hasShortName = /^(components|hooks)/.test(folder);
      const name = hasShortName ? file : path;
      if (!file.includes(".test.") && !guide.includes(`\`${name}\``)) {
        missing.push(path);
      }
    }
  }
  assert.deepEqual(missing, []);
});

test("AGENTS.md names no file that is gone", async () => {
  const files = (await readdir(ROOT, { recursive: true })).filter(
    (file) => !file.startsWith("node_modules") && !file.startsWith(".next"),
  );
  const named = [...guide.matchAll(/`([\w/.-]+\.(?:tsx?|css|md))`/g)].map(
    ([, file]) => file,
  );
  const gone = named.filter(
    (name) =>
      !existsSync(new URL(name, ROOT)) &&
      !files.some((file) => file.endsWith(`/${name}`)),
  );
  assert.deepEqual(gone, []);
});
