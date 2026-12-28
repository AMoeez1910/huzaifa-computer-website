import assert from "node:assert/strict";
import { test } from "node:test";
import { cartridgeFits } from "./cartridges.ts";

const p1102 = {
  name: "HP LaserJet Pro P1102",
  description: "Toner: Takes the HP 85A (CE285A) cartridge.",
};
const m26a = {
  name: "HP LaserJet Pro MFP M26a",
  description: "Toner: Takes the HP 79A (CF279A) cartridge.",
};

test("a cartridge fits a printer that names it", () => {
  assert.ok(cartridgeFits("HP 85A Black Toner", p1102));
  assert.ok(cartridgeFits("Toner CE285A", p1102));
  assert.ok(cartridgeFits("Toner for HP P1102", p1102));
  assert.ok(cartridgeFits("HP 35A/85A toner", p1102));
});

test("similar numbers do not match", () => {
  assert.ok(!cartridgeFits("HP 285A Toner", p1102));
  assert.ok(!cartridgeFits("Toner for HP P1102w", p1102));
  assert.ok(!cartridgeFits("HP 26A Toner", m26a));
  assert.ok(!cartridgeFits("Black toner", p1102));
});
