#!/usr/bin/env node
/**
 * Fails the build when the catalog dataset and its assets are out of sync:
 * missing/duplicate slugs, missing product images, unknown brand/category ids,
 * missing source PDF. Runs automatically before `npm run build` (prebuild).
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(readFileSync(join(root, "src/data/catalog-products.json"), "utf8"));

const BRANDS = new Set(["glanz", "heidy", "vix"]);
const CATEGORIES = new Set(["laundry", "home", "sanitary", "hand-care", "industrial"]);
const HAZARDS = new Set(["bleach", "acid", "alcohol", "industrial"]);

const errors = [];
const seen = new Set();

for (const p of products) {
  const id = p.slug ?? "(no slug)";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) errors.push(`${id}: slug must be lowercase ascii with dashes`);
  if (seen.has(id)) errors.push(`${id}: duplicate slug`);
  seen.add(id);
  if (!existsSync(join(root, "public/catalog", `${id}.webp`))) errors.push(`${id}: missing public/catalog/${id}.webp`);
  if (!BRANDS.has(p.brand)) errors.push(`${id}: unknown brand "${p.brand}"`);
  if (!CATEGORIES.has(p.category)) errors.push(`${id}: unknown category "${p.category}"`);
  if (p.hazard && !HAZARDS.has(p.hazard)) errors.push(`${id}: unknown hazard "${p.hazard}"`);
  for (const f of ["name", "summary", "description"]) {
    if (!p[f] || !String(p[f]).trim()) errors.push(`${id}: empty "${f}"`);
  }
  if (!Array.isArray(p.sizes)) errors.push(`${id}: "sizes" must be an array`);
  if (p.barcode && !/^\d{13}$/.test(p.barcode)) errors.push(`${id}: barcode must be 13 digits`);
}

if (!existsSync(join(root, "public/catalog/sirona-glanz-product-catalog.pdf"))) {
  errors.push("missing public/catalog/sirona-glanz-product-catalog.pdf");
}

if (errors.length) {
  console.error(`Catalog verification failed (${errors.length}):\n - ${errors.join("\n - ")}`);
  process.exit(1);
}
console.log(`Catalog OK: ${products.length} products, all images present.`);
