# COD RTO Reduction — AI Skill Pack

**By Zilly Shah — TZ Associates** · pinspiremedia1234@gmail.com

An installable AI skill (plus the scripts and templates it uses) for
Cash-on-Delivery sellers in Pakistan who are losing money on returned
orders. It scores every order's risk **before** dispatch, confirms it in
Roman Urdu or English with a one-word reply, and records the outcome so
return patterns become visible in your own data.

## Why this exists

Most RTO is decided before the parcel leaves: an unconfirmed order, a bad
phone number, a vague address, or a total the customer never agreed to.
This pack attacks those causes directly — no new software to buy, no
customer data sent anywhere.

## What's inside

| File | What it is |
|---|---|
| `SKILL.md` | The AI skill itself — install it in your AI assistant, or read it as a team SOP |
| `references/confirmation-scripts.md` | WhatsApp/SMS scripts: first confirmation, reminder, final hold, confirmed, cancelled, address fix (Roman Urdu + English) |
| `references/risk-scoring.md` | Every scoring rule, its weight, and how to tune thresholds to your store |
| `scripts/risk-score.js` | Dependency-free Node scorer + confirmation-message builder |
| `templates/order-sheet-headers.csv` | Order-tracking sheet headers (risk, confirmation, courier, return reason) |
| `templates/messages.json` | The scripts as fill-in templates for automation tools |
| `examples/sample-orders.json` | Fictional sample orders to test with |
| `test/risk-score.test.js` | Test suite — `node test/risk-score.test.js` |

## Quick start

**As an AI skill:** copy this folder into your AI assistant's skills
directory (the `SKILL.md` frontmatter name is `cod-rto-reduction`), then
ask things like *"mere COD orders return ho rahe hain"* or *"ye order ship
karun ya nahi?"*.

**As a scorer:**

```bash
node scripts/risk-score.js examples/sample-orders.json
```

```json
{"order_number":1042,"phone":"0300-1234567","score":0,"band":"LOW","action":"CONFIRM_AND_SHIP","flags":[]}
{"order_number":1043,"phone":"0321-7654321","score":15,"band":"MEDIUM","action":"CONFIRM_FIRST","flags":["high_value_order"]}
{"order_number":1044,"phone":null,"score":100,"band":"HIGH","action":"HOLD_REVIEW","flags":["invalid_or_missing_phone","short_or_missing_address","missing_city","no_line_items","missing_customer_name"]}
```

Each order also prints a ready-to-send Roman Urdu confirmation message
when the phone number is valid.

**As an SOP:** give `references/confirmation-scripts.md` to whoever confirms
orders, and track every order with the sheet headers in `templates/`.

## The workflow in one line

Score → confirm (YES or it doesn't ship) → remind once → hold, don't ship
on silence → log the outcome and the return reason, every time.

## Verified

`node test/risk-score.test.js` — 12/12 tests pass: Pakistani phone
normalization (`+92…`, `92…`, `3…` formats), LOW/MEDIUM/HIGH banding,
high-value thresholds, score cap, and confirmation-message contents in
both languages.

## Related tools by TZ Associates

- [COD Profit Calculator](https://github.com/Tzassociates-51214/shopify-cod-profit-calculator) — real profit after RTO, courier charges and ad spend
- [n8n Shopify COD Order Logger + Risk Check](https://github.com/Tzassociates-51214/n8n-shopify-cod-order-logger) — auto-log and risk-flag new Shopify orders in Google Sheets

## Want this set up for your store?

I build Shopify stores and automation systems for e-commerce brands.
**Zilly Shah — TZ Associates** · pinspiremedia1234@gmail.com

MIT License.
