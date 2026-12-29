import assert from "node:assert/strict";
import { test } from "node:test";
import { priceFacts } from "./pricing.ts";

const printer = (name, amount, extra = {}) => ({
  name,
  price: amount && { amount, original: null, percentOff: 0 },
  soldOut: false,
  function: "Print Only",
  type: "Black and White",
  condition: "Used",
  ...extra,
});
const summary = (items) =>
  priceFacts(items).map(({ label, count, item }) => [label, item.name, count]);

test("the price summary picks the cheapest of each group", () => {
  assert.deepEqual(
    summary([
      printer("B", 30_000, { function: "All-in-One" }),
      printer("A", 20_000),
      printer("C", 60_000, { function: "All-in-One", type: "Color" }),
    ]),
    [
      ["Lowest price", "A", undefined],
      ["Highest price", "C", undefined],
      ["Print, scan and copy (3 in 1)", "B", 2],
      ["Color", "C", 1],
    ],
  );
});

test("sold out and unpriced products are left out", () => {
  assert.deepEqual(
    summary([
      printer("A", 20_000),
      printer("Sold", 10_000, { soldOut: true }),
      printer("Ask", null),
    ]),
    [],
  );
});
