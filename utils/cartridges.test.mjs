import assert from "node:assert/strict";
import { test } from "node:test";
import { checkIsCartridgeForPrinter } from "./cartridges.ts";

const p1102 = {
  name: "HP LaserJet Pro P1102",
  description: "Toner: Takes the HP 85A (CE285A) cartridge.",
};
const m26a = {
  name: "HP LaserJet Pro MFP M26a",
  description: "Toner: Takes the HP 79A (CF279A) cartridge.",
};

test("a cartridge fits a printer that names it", () => {
  assert.ok(checkIsCartridgeForPrinter("HP 85A Black Toner", p1102));
  assert.ok(checkIsCartridgeForPrinter("Toner CE285A", p1102));
  assert.ok(checkIsCartridgeForPrinter("Toner for HP P1102", p1102));
  assert.ok(checkIsCartridgeForPrinter("HP 35A/85A toner", p1102));
});

test("similar numbers do not match", () => {
  assert.ok(!checkIsCartridgeForPrinter("HP 285A Toner", p1102));
  assert.ok(!checkIsCartridgeForPrinter("Toner for HP P1102w", p1102));
  assert.ok(!checkIsCartridgeForPrinter("HP 26A Toner", m26a));
  assert.ok(!checkIsCartridgeForPrinter("Black toner", p1102));
});
