---
name: cod-rto-reduction
description: "Use when a Shopify / WooCommerce / WhatsApp seller in Pakistan (or any COD market) wants to cut Cash-on-Delivery returns (RTO): score an order's risk before shipping, write order-confirmation and follow-up messages (Roman Urdu + English), design a confirmation workflow, audit why orders come back, or set up an order-tracking sheet. Triggers: 'RTO kam karo', 'COD orders return ho rahe hain', 'order confirmation message', 'fake orders', 'ye order ship karun ya nahi', 'COD risk check'. Don't use for ad copy, store design, or courier rate negotiation — those need their own playbooks."
metadata:
  version: 1.0.0
  category: e-commerce-operations
license: MIT
triggers:
  - "RTO"
  - "COD order confirmation"
  - "fake orders"
  - "order return ho gaya"
  - "confirmation message likho"
  - "ship karun ya nahi"
---

# COD RTO Reduction

A practical operating skill for Cash-on-Delivery sellers: catch risky orders
**before** you pay courier charges on them, confirm every order in the
customer's own language, and keep a clean record so returns stop being a
surprise.

Built by **Zilly Shah — TZ Associates** · pinspiremedia1234@gmail.com

## The core idea

Most RTO is decided before dispatch. An order that is never confirmed, has a
bad phone number, a vague address, or a total the customer never agreed to
is already a return — the courier just delivers the news. This skill works
three levers, in order:

1. **Score** every order for risk before shipping (see `scripts/risk-score.js`).
2. **Confirm** every order with a short message the customer can answer with
   one word (see `references/confirmation-scripts.md`).
3. **Record** the outcome of every order so next week's decisions use data,
   not memory (see `templates/order-sheet-headers.csv`).

## When to use this skill

- "Mere COD orders bohat return hote hain, kya karun?"
- Writing / fixing WhatsApp or SMS order-confirmation messages.
- Deciding whether a specific order is safe to ship.
- Setting up a confirmation + follow-up routine for a small team.
- Auditing a sheet of past orders to find return patterns (city, product,
  price band, source).

## Workflow

### 1. Gather the minimum facts

Ask at most four questions, only if the answer changes the advice:

- Platform (Shopify / WooCommerce / WhatsApp-only) and courier(s) used.
- Rough daily order volume and who confirms orders today (owner / staff / nobody).
- Current confirmation method (call, WhatsApp, SMS, none).
- What data exists: an order sheet/export, or nothing yet.

Never invent the seller's numbers. If they don't know their RTO rate, the
first deliverable is measuring it (step 5), not a benchmark from the internet.

### 2. Score the order before dispatch

Run the bundled scorer, or apply the same rules by hand:

```bash
node scripts/risk-score.js examples/sample-orders.json
```

Rules and thresholds are documented in `references/risk-scoring.md`. Output
is a 0–100 score, a band (`LOW` / `MEDIUM` / `HIGH`), the flags that fired,
and one action:

| Band | Action |
|---|---|
| `LOW` | `CONFIRM_AND_SHIP` — send confirmation, ship on YES |
| `MEDIUM` | `CONFIRM_FIRST` — ship only after an explicit YES |
| `HIGH` | `HOLD_REVIEW` — call the customer; do not dispatch on silence |

Thresholds (e.g. the high-value amount) are editable constants at the top of
`scripts/risk-score.js` — set them to the seller's own price range.

### 3. Confirm in the customer's language

Use the scripts in `references/confirmation-scripts.md`. Non-negotiables:

- One message, one question: total amount + "YES reply karein".
- State the exact COD total the customer will pay at the door — price
  surprise at delivery is a return reason you control completely.
- Roman Urdu for Pakistani customers unless the customer wrote in English.
- Never confirm with a discount, delivery date, or guarantee the seller has
  not approved. If delivery time is unknown, say it is being confirmed.

### 4. Follow up on a fixed cadence, then stop

- No reply in ~4 working hours → one short reminder (script included).
- No reply by next working day → one final message, then mark `NO_RESPONSE`
  and do **not** ship. Shipping an unconfirmed COD order to "try your luck"
  converts a free cancellation into a paid return.
- Customer says no / wrong order → cancel politely, log the reason verbatim.

### 5. Record every outcome

One row per order, updated at each step. Minimum columns are in
`templates/order-sheet-headers.csv`. Weekly, compute from the sheet only:

- Confirmation rate = confirmed ÷ orders received
- RTO rate = returned ÷ shipped
- Top return reasons, top return cities, return rate by price band

Report these as the seller's own measured numbers. Do not compare against
invented industry averages.

## Guardrails

- No bulk unsolicited messaging. Confirmation messages go only to people who
  just placed an order, on the number they gave.
- Never mark an order "confirmed" on silence, a read receipt, or a family
  member's guess — only the customer's own YES (or a logged phone call).
- Keep customer phone numbers and addresses inside the seller's own sheet /
  systems. Do not paste them into public tools or chats.
- If a customer asks to cancel, cancel. Arguing a COD customer into accepting
  a parcel they don't want manufactures an RTO.

## Files in this pack

- `SKILL.md` — this file (install as an AI skill, or read as an SOP)
- `references/confirmation-scripts.md` — Roman Urdu + English message scripts
- `references/risk-scoring.md` — scoring rules and how to tune them
- `scripts/risk-score.js` — dependency-free Node scorer + message builder
- `templates/order-sheet-headers.csv` — order tracking sheet headers
- `templates/messages.json` — the same scripts as fill-in templates
- `examples/sample-orders.json` — sample orders (fictional) to test with
- `test/risk-score.test.js` — run `node test/risk-score.test.js`
