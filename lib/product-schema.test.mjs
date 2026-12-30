import assert from "node:assert/strict";
import { test } from "node:test";
import { productPatchSchemas, productSchemas } from "./product-schema.ts";

const toner = {
  name: "HP 85A Black Toner (CE285A)",
  brand: "",
  category: "Toner Cartridges",
  price: null,
  discount: 0,
  description: "",
  main_image: "",
  images: [],
  is_active: true,
  sold_out: false,
};
const printer = {
  ...toner,
  name: "HP LaserJet Pro P1102",
  brand: "HP",
  category: "LaserJet",
  price: 22_000,
  main_image: "https://example.test/photo.jpg",
  type: "",
  function: "",
  usage: [],
  is_featured: false,
  is_new: false,
};
const message = (result) => result.error?.issues[0].message;

test("toner can be saved without a price or a photo", () => {
  assert.ok(productSchemas.accessories.safeParse(toner).success);
});

test("a printer needs a price and a photo", () => {
  const { printers } = productSchemas;
  assert.ok(printers.safeParse(printer).success);
  assert.equal(
    message(printers.safeParse({ ...printer, price: null })),
    "Enter a price",
  );
  assert.equal(
    message(printers.safeParse({ ...printer, main_image: "" })),
    "Add a photo",
  );
});

test("the product list follows the same price rules as the form", () => {
  const { printers, accessories } = productPatchSchemas;
  assert.ok(accessories.safeParse({ price: null }).success);
  assert.ok(!printers.safeParse({ price: null }).success);
  assert.ok(!accessories.safeParse({ price: 0 }).success);
});
