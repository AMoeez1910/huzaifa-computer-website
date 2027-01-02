import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkPassword,
  checkSession,
  hashPassword,
  makeSession,
} from "./password.ts";

const EMAIL = "owner@example.test";
const hash = hashPassword("correct horse");
const later = Date.now() + 60_000;

test("only the right password is accepted", () => {
  assert.equal(checkPassword("correct horse", hash), true);
  assert.equal(checkPassword("correct horse ", hash), false);
  assert.equal(checkPassword("", hash), false);
});

test("the same password never gives the same hash", () => {
  assert.notEqual(hashPassword("correct horse"), hash);
});

test("a session works for its own admin until it ends", () => {
  const session = makeSession(EMAIL, later, hash);
  assert.equal(checkSession(session, EMAIL, hash), true);
  assert.equal(checkSession(session, "other@example.test", hash), false);
  assert.equal(
    checkSession(makeSession(EMAIL, Date.now() - 1, hash), EMAIL, hash),
    false,
  );
});

test("a session cannot be made longer or made up", () => {
  const [, signature] = makeSession(EMAIL, later, hash).split(".");
  assert.equal(checkSession(`${later + 1}.${signature}`, EMAIL, hash), false);
  for (const session of ["", ".", "x.y", `${later}.`, `${later}`]) {
    assert.equal(checkSession(session, EMAIL, hash), false);
  }
});

test("a new password ends every session", () => {
  const session = makeSession(EMAIL, later, hash);
  assert.equal(checkSession(session, EMAIL, hashPassword("new one")), false);
});
