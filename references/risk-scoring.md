# Risk Scoring Rules

Implemented in `scripts/risk-score.js`. Score is the sum of flag weights,
capped at 100. Higher = riskier.

| Flag | Weight | Why it matters |
|---|---|---|
| `invalid_or_missing_phone` | 40 | No working number = no confirmation, no courier contact. The single strongest return signal you can check for free. |
| `short_or_missing_address` | 25 | "Near park, Lahore" cannot be delivered. Couriers return what they cannot find. |
| `missing_or_zero_total` | 20 | A COD order with no agreed amount guarantees a dispute at the door. |
| `missing_city` | 15 | Routing and courier assignment need a city. |
| `high_value_order` (≥ Rs 15,000) | 15 | Bigger totals get refused more often; also your loss per return is larger. |
| `very_high_value_order` (≥ Rs 30,000) | 25 | Same, stronger. Replaces (not adds to) the high-value weight. |
| `no_line_items` | 15 | Empty orders are usually test/fake checkouts. |
| `unusually_large_quantity` (> 10 units) | 15 | Bulk COD from a stranger deserves a phone call first. |
| `missing_customer_name` | 10 | Anonymous orders confirm poorly. |

## Bands and actions

| Score | Band | Action |
|---|---|---|
| 0–14 | `LOW` | `CONFIRM_AND_SHIP` — send confirmation, ship on YES |
| 15–49 | `MEDIUM` | `CONFIRM_FIRST` — ship only after an explicit YES |
| 50–100 | `HIGH` | `HOLD_REVIEW` — call the customer; never dispatch on silence |

## Tuning it to your store

Edit the constants at the top of `scripts/risk-score.js`:

- `HIGH_VALUE_PKR` / `VERY_HIGH_VALUE_PKR` — set relative to your average
  order value. If your average order is Rs 2,000, Rs 15,000 is already
  "very high". If you sell furniture, raise both.
- `MIN_ADDRESS_CHARS` — raise it if your courier keeps failing on short
  addresses; lower it only if your customers reliably write short but
  complete addresses.
- `MAX_PLAUSIBLE_QTY` — set above your largest normal retail order.

Then check the scorer against last month's real orders: did the returned
ones score higher than the delivered ones? Adjust weights until they do.
That check — on your own data — is worth more than any generic benchmark.

## What this scorer deliberately does not do

- It does not look up phone numbers, CNICs, or customer history anywhere.
  Everything is computed locally from the order you already have.
- It does not auto-cancel anything. It recommends; a human decides.
- It does not predict a return percentage. It ranks orders so your
  confirmation effort goes where the risk is.
