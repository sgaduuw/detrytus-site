"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { toTrits, total, flip, step, sumText, mount } = require("../static/trits.js");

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

// Just enough of a page for mount() to build the toy in.
function fakePage() {
  const made = [];
  class Element {
    constructor(tag) {
      Object.assign(this, { tag, dataset: {}, attributes: {}, heard: {} });
      made.push(this);
    }
    append() {}
    replaceChildren() {}
    setAttribute(name, value) {
      this.attributes[name] = value;
    }
    addEventListener(name, act) {
      this.heard[name] = act;
    }
  }
  global.document = { createElement: (tag) => new Element(tag) };
  global.window = { addEventListener() {} };
  const toy = new Element("div");
  toy.dataset = { start: "7", counter: "" };
  mount(toy);
  return {
    switches: made.filter((e) => e.tag === "input"),
    output: made.find((e) => e.tag === "output"),
    count: made.find((e) => e.textContent === "Count"),
  };
}

test("flipping a switch while counting stops the count and keeps the flip", (t) => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  const { switches, output, count } = fakePage();
  count.heard.click();
  t.mock.timers.tick(600);
  assert.equal(output.textContent, "= 8");
  switches[0].value = "1"; // the 27
  switches[0].heard.input();
  assert.equal(output.textContent, "= 35");
  assert.equal(count.textContent, "Count");
  t.mock.timers.tick(6000);
  assert.equal(output.textContent, "= 35");
});
