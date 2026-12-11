"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { toTrits, total, flip, step, sumText } = require("../static/trits.js");

test("every number from -40 to 40 survives the round trip", () => {
  for (let n = -40; n <= 40; n++) assert.equal(total(toTrits(n)), n);
});

test("seven", () => assert.deepEqual(toTrits(7), [0, 1, -1, 1]));

test("trits are never -0", () => {
  for (let n = -40; n <= 40; n++) {
    assert.ok(toTrits(n).every((t) => !Object.is(t, -0)), String(n));
  }
});

test("flipping negates, and never makes -0", () => {
  assert.deepEqual(flip([0, 1, -1, 1]), [0, -1, 1, -1]);
  assert.ok(flip([0, 0, 0, 0]).every((t) => Object.is(t, 0)));
});

test("rolls over both ways", () => {
  assert.equal(step(40, 1), -40);
  assert.equal(step(-40, -1), 40);
  assert.equal(step(4, 1), 5);
});

test("sums", () => {
  assert.equal(sumText([0, 1, -1, 1]), "9 − 3 + 1");
  assert.equal(sumText([0, -1, 1, 0]), "−9 + 3");
  assert.equal(sumText([0, 0, 0, 0]), "0");
});
