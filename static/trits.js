// The switches: four trits, worth 27, 9, 3 and 1, that the reader flips.
// Every <div class="trits" data-start="N"> on a page becomes a set of them,
// showing N, in place of whatever the div held for readers without
// JavaScript. With data-counter it also counts: it keeps what the div held,
// and gains the sum worked out and buttons to step, run and negate it.
//
// Trits are -1, 0 or 1, the heaviest first.

"use strict";

const PLACES = 4;
const COUNT_MS = 600; // between numbers, when counting by itself
const MINUS = "−"; // a real minus sign, not a hyphen

// The trits of a whole number: each place takes the remainder nearest zero.
function toTrits(n, places = PLACES) {
  const trits = [];
  for (let i = 0; i < places; i++) {
    const third = Math.round(n / 3);
    trits.unshift(n - 3 * third);
    n = third;
  }
  return trits;
}

function total(trits) {
  return trits.reduce((sum, trit) => 3 * sum + trit, 0);
}

// 0 - t rather than -t, which would make -0 of 0.
function flip(trits) {
  return trits.map((trit) => 0 - trit);
}

// n + by, rolling over at the ends as a mileage counter does.
function step(n, by, places = PLACES) {
  const patterns = 3 ** places;
  const top = (patterns - 1) / 2;
  return ((((n + by + top) % patterns) + patterns) % patterns) - top;
}

// How the trits add up: "9 − 3 + 1".
function sumText(trits) {
  let text = "";
  trits.forEach((trit, i) => {
    if (!trit) return;
    const sign = trit < 0 ? MINUS : "+";
    const weight = 3 ** (trits.length - 1 - i);
    if (text) text += ` ${sign} ${weight}`;
    else text = (trit < 0 ? MINUS : "") + weight;
  });
  return text || "0";
}

const signed = (n) => (n < 0 ? MINUS + -n : String(n));

function mount(element) {
  const make = (tag, className, text = "") => {
    const made = document.createElement(tag);
    made.className = className;
    made.textContent = text;
    return made;
  };

  const start = Number(element.dataset.start) || 0;
  const row = make("div", "trits-row");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", "Four switches that make a number");
  const output = make("output", "trits-total");
  let trits = toTrits(start);

  const switches = trits.map((_, i) => {
    const weight = 3 ** (PLACES - 1 - i);
    const holder = make("div", "trit");
    // A slider with three stops, so that the keyboard, touch and screen
    // readers all work it without help.
    const input = make("input", "trit-switch");
    Object.assign(input, { type: "range", min: -1, max: 1, step: 1 });
    input.autocomplete = "off";
    input.setAttribute("aria-label", `${weight}s place`);
    const sign = make("span", "trit-sign");
    sign.setAttribute("aria-hidden", "true");
    const label = make("span", "trit-weight", weight);
    label.setAttribute("aria-hidden", "true");
    holder.append(label, input, sign);
    row.append(holder);
    input.addEventListener("input", () => {
      trits[i] = Number(input.value); // before stop(), which shows trits
      stop();
      show();
    });
    return { holder, input, sign };
  });

  function show() {
    switches.forEach(({ holder, input, sign }, i) => {
      const trit = trits[i];
      const name = ["minus", "zero", "plus"][trit + 1];
      input.value = trit;
      input.setAttribute("aria-valuetext", name);
      holder.dataset.trit = name;
      sign.textContent = [MINUS, "0", "+"][trit + 1];
    });
    output.textContent = `= ${signed(total(trits))}`;
    sum.textContent = sumText(trits);
  }

  const sum = make("span", "trits-sum");
  let counting = null;
  let count = null; // the Count button

  function stop() {
    if (counting === null) return;
    clearInterval(counting);
    counting = null;
    count.textContent = "Count";
    // Not a word while it ran: say only the number it stopped on.
    output.setAttribute("aria-live", "polite");
    show();
  }

  function move(by) {
    trits = toTrits(step(total(trits), by));
    show();
  }

  row.append(output);
  if ("counter" in element.dataset) {
    row.append(sum);
    const buttons = make("div", "trits-buttons");
    const button = (text, act) => {
      const made = make("button", "", text);
      made.type = "button";
      made.addEventListener("click", act);
      buttons.append(made);
      return made;
    };
    const stopping = (act) => () => {
      stop();
      act();
    };
    button(`${MINUS}1`, stopping(() => move(-1)));
    button("+1", stopping(() => move(1)));
    count = button("Count", () => {
      if (counting !== null) return stop();
      output.setAttribute("aria-live", "off");
      count.textContent = "Stop";
      counting = setInterval(() => move(1), COUNT_MS);
    });
    button("Flip all", stopping(() => {
      trits = flip(trits);
      show();
    }));
    element.append(row, buttons);
  } else {
    element.replaceChildren(row);
  }
  element.hidden = false;
  show();
  // A browser may put back what the sliders held before a reload or Back.
  window.addEventListener("pageshow", () => {
    stop();
    trits = toTrits(start);
    show();
  });
}

if (typeof document !== "undefined") {
  document.querySelectorAll(".trits").forEach(mount);
}
if (typeof module !== "undefined") {
  module.exports = { toTrits, total, flip, step, sumText, mount };
}
