<!-- Built by @frenkiofficial — https://github.com/frenkiofficial -->
# Shipping Cost Calculator

Work out the real cost of sending a parcel — pick a route, enter the box, compare Standard, Express, and Overnight rates side by side, and see the full price breakdown live.

Live demo: https://frenkiofficial.github.io/shipping-cost-calculator/

## Features

- 5 origins (Solok, Jakarta, Bandung, Surabaya, Medan) with a small pickup factor per origin
- 10 destination zones — 5 domestic (Jabodetabek, Java, Sumatra, Kalimantan, Sulawesi) and 5 international (Singapore, Malaysia, Australia, USA, Europe), each with its own price multiplier and delivery days
- Actual weight (0.1–30 kg) plus optional box dimensions — volumetric weight is L × W × H ÷ 5000, and the courier charges whichever is heavier
- 3 couriers, each with its own base fee, per-kg rate, and fuel surcharge: Standard ($4.50 base, $1.80/kg, 12% fuel), Express ($9.00, $3.40/kg, 15%), Overnight ($18.00, $6.50/kg, 18%)
- Insurance toggle — 2% of the declared parcel value
- Promo codes with validation: `FREESHIP10` (10% off), `WELCOME15` (15% off), `SHOP5` (5% off) — invalid codes are flagged, not silently ignored
- Live breakdown for the selected courier: base fee + weight charge + fuel surcharge + insurance − discount = total
- Comparison table for all 3 couriers with the cheapest highlighted — click a row to switch to that courier
- Delivery estimate (business days) and the chargeable weight used, shown for every quote
- 3 sample shipments: a small parcel to Jakarta, a heavy box to Singapore, a fragile gift to Sydney

## How to use

1. Open the demo link above (or open `index.html` locally).
2. Click a sample shipment, or fill in the form yourself: origin, destination, weight, box size, courier, insurance, promo code.
3. The breakdown, total, delivery estimate, and comparison table update instantly.
4. The green row in the comparison table is always the cheapest option for that parcel.

Calculation order (shown in the breakdown): base fee + weight charge → fuel surcharge → insurance → subtotal → promo discount → total. Weight charge = per-kg rate × chargeable weight × zone multiplier × origin factor.

## Worked examples

- **Small parcel to Jakarta** (Solok → Jabodetabek, 1.2 kg, 20×15×10 cm, Standard): volumetric weight is 0.60 kg, so chargeable weight is 1.20 kg. Base $4.50 + weight $1.80 × 1.2 × 1.00 × 1.00 = $2.16 + fuel 12% of $6.66 = $0.80 → **$7.46**, 2 business days.
- **Heavy box to Singapore** (Solok → Singapore, 8 kg, 50×40×35 cm, Express, $320 declared, insured, FREESHIP10): volumetric weight is 14.00 kg, so chargeable weight is 14.00 kg. Base $9.00 + weight $3.40 × 14 × 2.20 = $104.72 + fuel 15% of $113.72 = $17.06 + insurance 2% of $320 = $6.40 → subtotal $137.18 − 10% promo $13.72 → **$123.46**, 3 business days.
- **Fragile gift to Sydney** (Solok → Australia, 2.5 kg, 30×25×20 cm, Overnight, $120 declared, insured): volumetric weight is 3.00 kg, so chargeable weight is 3.00 kg. Base $18.00 + weight $6.50 × 3 × 3.40 = $66.30 + fuel 18% of $84.30 = $15.17 + insurance 2% of $120 = $2.40 → **$101.87**, 3 business days.

## Tech stack

- Plain HTML, CSS, and JavaScript — no framework, no build step
- All pricing logic in pure functions, testable in Node
- Works from `file://` and GitHub Pages

## Files

- `index.html` — page structure
- `styles.css` — modern minimalist styling
- `data.js` — origins, zones, couriers, promo codes, sample shipments (`SHIPPING_DATA`)
- `app.js` — pricing logic and UI wiring (all names prefixed `SC_`)
