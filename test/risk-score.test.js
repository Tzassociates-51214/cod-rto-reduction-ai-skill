"use strict";
const assert = require("assert");
const { normalizePhone, scoreOrder, buildConfirmationMessage } =
  require("../scripts/risk-score.js");

let passed = 0;
const check = (name, fn) => { fn(); passed++; console.log("ok -", name); };

const clean = {
  order_number: 1042, customer_name: "Ali Raza", phone: "0300-1234567",
  city: "Lahore", address: "House 12, Street 3, Gulberg III",
  total_pkr: 2499, items: [{ title: "Serum", quantity: 1 }],
};

// Phone normalization: every common PK format lands in one shape.
check("phone +92 format", () =>
  assert.strictEqual(normalizePhone("+92 300 1234567"), "0300-1234567"));
check("phone 92 format", () =>
  assert.strictEqual(normalizePhone("923001234567"), "0300-1234567"));
check("phone bare 3xx format", () =>
  assert.strictEqual(normalizePhone("3001234567"), "0300-1234567"));
check("phone garbage rejected", () =>
  assert.strictEqual(normalizePhone("12345"), null));
check("phone missing rejected", () =>
  assert.strictEqual(normalizePhone(""), null));

// Scoring bands.
check("clean order is LOW / CONFIRM_AND_SHIP", () => {
  const r = scoreOrder(clean);
  assert.strictEqual(r.score, 0);
  assert.strictEqual(r.band, "LOW");
  assert.strictEqual(r.action, "CONFIRM_AND_SHIP");
  assert.deepStrictEqual(r.flags, []);
});
check("bad phone + short address + no city is HIGH / HOLD_REVIEW", () => {
  const r = scoreOrder({ ...clean, phone: "123", address: "near park", city: "" });
  assert.strictEqual(r.band, "HIGH");
  assert.strictEqual(r.action, "HOLD_REVIEW");
  assert.ok(r.flags.includes("invalid_or_missing_phone"));
  assert.ok(r.flags.includes("short_or_missing_address"));
  assert.ok(r.flags.includes("missing_city"));
});
check("high-value order alone is MEDIUM / CONFIRM_FIRST", () => {
  const r = scoreOrder({ ...clean, total_pkr: 20000 });
  assert.strictEqual(r.band, "MEDIUM");
  assert.strictEqual(r.action, "CONFIRM_FIRST");
  assert.deepStrictEqual(r.flags, ["high_value_order"]);
});
check("very-high-value replaces (not stacks) high-value weight", () => {
  const r = scoreOrder({ ...clean, total_pkr: 45000 });
  assert.deepStrictEqual(r.flags, ["very_high_value_order"]);
  assert.strictEqual(r.score, 25);
});
check("score caps at 100", () => {
  const r = scoreOrder({ order_number: 1, customer_name: "", phone: "",
    city: "", address: "", total_pkr: 0, items: [] });
  assert.strictEqual(r.score, 100);
  assert.strictEqual(r.band, "HIGH");
});

// Confirmation messages carry the exact total and a one-word reply ask.
check("roman urdu message has name, order, total, YES", () => {
  const m = buildConfirmationMessage(clean);
  assert.ok(m.includes("Ali Raza") && m.includes("#1042"));
  assert.ok(m.includes("Rs 2,499") && m.includes("YES"));
});
check("english message has name, order, total, YES", () => {
  const m = buildConfirmationMessage(clean, "en");
  assert.ok(m.includes("Ali Raza") && m.includes("#1042"));
  assert.ok(m.includes("Rs 2,499") && m.includes("YES"));
});

console.log(`\n${passed} tests passed`);
