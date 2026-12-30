import assert from "node:assert/strict";
import { test } from "node:test";
import { getPrice, getPriceFacts } from "./pricing.ts";
import { getCampaignStatus } from "./campaign.ts";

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
  getPriceFacts(items).map(({ label, count, item }) => [
    label,
    item.name,
    count,
  ]);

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

const offer = {
  enabled: true,
  startsOn: "2027-01-01",
  endsOn: "2027-01-31",
  bannerText: "Sale",
  discountPercent: 20,
  appliesTo: "all",
  brand: "",
};
const product = { price: 19_999, discount: 0, brand: "HP" };

test("customers get the bigger discount, never both", () => {
  const amount = (discount) =>
    getPrice({ ...product, price: 10_000, discount }, "printers", offer).amount;
  assert.equal(amount(10), 8_000);
  assert.equal(amount(30), 7_000);
});

test("prices are whole rupees and keep the price before the discount", () => {
  assert.deepEqual(getPrice({ ...product, discount: 15 }, "printers", null), {
    amount: 16_999,
    original: 19_999,
    percentOff: 15,
  });
});

test("an offer only covers its own products and brand", () => {
  const percentOff = (change) =>
    getPrice(product, "printers", { ...offer, ...change }).percentOff;
  assert.equal(percentOff({ brand: "HP" }), 20);
  assert.equal(percentOff({ brand: "Epson" }), 0);
  assert.equal(percentOff({ appliesTo: "accessories" }), 0);
});

test("a product without a price has none, even during an offer", () => {
  assert.equal(
    getPrice({ ...product, price: null }, "accessories", offer),
    null,
  );
});

test("an offer starts and ends at midnight in Pakistan", () => {
  const status = (time) => getCampaignStatus(offer, new Date(time));
  assert.equal(status("2026-12-31T18:59:00Z"), "scheduled");
  assert.equal(status("2026-12-31T19:00:00Z"), "live");
  assert.equal(status("2027-01-31T18:59:00Z"), "live");
  assert.equal(status("2027-01-31T19:00:00Z"), "ended");
  assert.equal(getCampaignStatus({ ...offer, enabled: false }), "off");
});
