#!/usr/bin/env node
/**
 * COD order risk scorer — Zilly Shah, TZ Associates (MIT)
 *
 * Scores a Cash-on-Delivery order 0-100 before dispatch so risky orders get
 * confirmed (or held) instead of turning into paid returns (RTO).
 *
 * Usage:
 *   node scripts/risk-score.js examples/sample-orders.json
 *   node scripts/risk-score.js --demo
 *
 * Input: a JSON array of orders, or a single order object:
 *   { "order_number": 1042, "customer_name": "Ali Raza",
 *     "phone": "0300-1234567", "city": "Lahore",
 *     "address": "House 12, Street 3, Gulberg", "total_pkr": 2499,
 *     "items": [{ "title": "Serum", "quantity": 1 }] }
 *
 * No dependencies. No network. Customer data never leaves your machine.
 */
"use strict";

// ---- Tunable thresholds (set these to YOUR store's price range) ----------
const HIGH_VALUE_PKR = 15000; // at/above this, always confirm first
const VERY_HIGH_VALUE_PKR = 30000;
const MIN_ADDRESS_CHARS = 15; // shorter than this is usually undeliverable
const MAX_PLAUSIBLE_QTY = 10; // more units than this in one COD order = check

/** Normalize a Pakistani mobile number to 03XX-XXXXXXX, or return null. */
function normalizePhone(raw) {
  if (raw == null) return null;
  let digits = String(raw).replace(/\D/g, "");
  if (digits.startsWith("0092")) digits = digits.slice(4);
  else if (digits.startsWith("92") && digits.length === 12) digits = digits.slice(2);
  if (digits.length === 10 && digits.startsWith("3")) digits = "0" + digits;
  if (!/^03\d{9}$/.test(digits)) return null;
  return digits.slice(0, 4) + "-" + digits.slice(4);
}

/**
 * Score one order.
 * Returns { order_number, phone, score, band, action, flags[] }.
 * Score = sum of flag weights, capped at 100. Higher = riskier.
 */
function scoreOrder(order) {
  const flags = [];
  const add = (flag, weight) => flags.push({ flag, weight });

  const phone = normalizePhone(order.phone);
  if (!phone) add("invalid_or_missing_phone", 40);

  const address = String(order.address || "").trim();
  if (address.length < MIN_ADDRESS_CHARS) add("short_or_missing_address", 25);

  if (!String(order.city || "").trim()) add("missing_city", 15);

  const total = Number(order.total_pkr) || 0;
  if (total >= VERY_HIGH_VALUE_PKR) add("very_high_value_order", 25);
  else if (total >= HIGH_VALUE_PKR) add("high_value_order", 15);
  if (total <= 0) add("missing_or_zero_total", 20);

  const items = Array.isArray(order.items) ? order.items : [];
  if (items.length === 0) add("no_line_items", 15);
  const qty = items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
  if (qty > MAX_PLAUSIBLE_QTY) add("unusually_large_quantity", 15);

  if (!String(order.customer_name || "").trim()) add("missing_customer_name", 10);

  const score = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const band = score >= 50 ? "HIGH" : score >= 15 ? "MEDIUM" : "LOW";
  const action =
    band === "HIGH" ? "HOLD_REVIEW" : band === "MEDIUM" ? "CONFIRM_FIRST" : "CONFIRM_AND_SHIP";

  return {
    order_number: order.order_number ?? null,
    phone,
    score,
    band,
    action,
    flags: flags.map((f) => f.flag),
  };
}

/** Ready-to-send confirmation message. lang: "roman-urdu" (default) | "en" */
function buildConfirmationMessage(order, lang = "roman-urdu") {
  const name = String(order.customer_name || "").trim() || "Customer";
  const total = Number(order.total_pkr) || 0;
  const num = order.order_number ?? "";
  if (lang === "en") {
    return (
      `Hello ${name}, your order #${num} has been received. ` +
      `Total: Rs ${total.toLocaleString("en-PK")} (Cash on Delivery). ` +
      `Please reply YES to confirm, and we will dispatch it.`
    );
  }
  return (
    `Assalam-o-Alaikum ${name}, aapka order #${num} mil gaya hai. ` +
    `Total: Rs ${total.toLocaleString("en-PK")} (Cash on Delivery). ` +
    `Confirm karne ke liye YES reply karein, phir hum dispatch kar dein ge.`
  );
}

if (require.main === module) {
  const fs = require("fs");
  const arg = process.argv[2];
  let orders;
  if (!arg || arg === "--demo") {
    orders = [
      { order_number: 1042, customer_name: "Ali Raza", phone: "+92 300 1234567",
        city: "Lahore", address: "House 12, Street 3, Gulberg III",
        total_pkr: 2499, items: [{ title: "Serum", quantity: 1 }] },
      { order_number: 1043, customer_name: "", phone: "12345",
        city: "", address: "near park", total_pkr: 20000, items: [] },
    ];
  } else {
    const parsed = JSON.parse(fs.readFileSync(arg, "utf8"));
    orders = Array.isArray(parsed) ? parsed : [parsed];
  }
  for (const order of orders) {
    const result = scoreOrder(order);
    console.log(JSON.stringify(result));
    if (result.phone) console.log("  message:", buildConfirmationMessage(order));
  }
}

module.exports = { normalizePhone, scoreOrder, buildConfirmationMessage };
