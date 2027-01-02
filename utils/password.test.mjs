import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPassword, hashPassword } from "./password.ts";

const hash = hashPassword("correct horse");

test("only the right password is accepted", () => {
  assert.equal(checkPassword("correct horse", hash), true);
  assert.equal(checkPassword("correct horse ", hash), false);
  assert.equal(checkPassword("", hash), false);
});

test("the same password never gives the same hash", () => {
  assert.notEqual(hashPassword("correct horse"), hash);
});
