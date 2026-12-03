// Built by @frenkiofficial — https://github.com/frenkiofficial
// All demo content lives in this single object. app.js only reads SHIPPING_DATA.
// Prices are in USD. Weight charge = per-kg rate x chargeable weight x zone
// multiplier x origin factor. Fuel surcharge applies to base fee + weight charge.
// Insurance is 2% of the declared value. Promo discounts apply to the subtotal
// (base + weight charge + fuel + insurance).
const SHIPPING_DATA = {
  volumetricDivisor: 5000,
  insuranceRate: 0.02,

  origins: [
    { id: "solok", label: "Solok, Indonesia", factor: 1.00, note: "Home base — no pickup surcharge" },
    { id: "jakarta", label: "Jakarta, Indonesia", factor: 0.95, note: "Main hub — 5% cheaper pickup" },
    { id: "bandung", label: "Bandung, Indonesia", factor: 0.97, note: "West Java hub" },
    { id: "surabaya", label: "Surabaya, Indonesia", factor: 0.98, note: "East Java hub" },
    { id: "medan", label: "Medan, Indonesia", factor: 1.05, note: "Remote pickup — 5% surcharge" }
  ],

  zones: [
    { id: "jabodetabek", label: "Jabodetabek (Jakarta area)", region: "Domestic", multiplier: 1.00, days: { standard: 2, express: 1, overnight: 1 } },
    { id: "java", label: "Java — other cities", region: "Domestic", multiplier: 1.10, days: { standard: 3, express: 2, overnight: 1 } },
    { id: "sumatra", label: "Sumatra — other cities", region: "Domestic", multiplier: 1.25, days: { standard: 4, express: 2, overnight: 1 } },
    { id: "kalimantan", label: "Kalimantan", region: "Domestic", multiplier: 1.45, days: { standard: 5, express: 3, overnight: 2 } },
    { id: "sulawesi", label: "Sulawesi", region: "Domestic", multiplier: 1.60, days: { standard: 6, express: 3, overnight: 2 } },
    { id: "singapore", label: "Singapore", region: "International", multiplier: 2.20, days: { standard: 5, express: 3, overnight: 2 } },
    { id: "malaysia", label: "Malaysia", region: "International", multiplier: 2.10, days: { standard: 5, express: 3, overnight: 2 } },
    { id: "australia", label: "Australia", region: "International", multiplier: 3.40, days: { standard: 7, express: 4, overnight: 3 } },
    { id: "usa", label: "United States", region: "International", multiplier: 4.60, days: { standard: 9, express: 5, overnight: 3 } },
    { id: "europe", label: "Europe", region: "International", multiplier: 4.80, days: { standard: 10, express: 6, overnight: 4 } }
  ],

  couriers: [
    { id: "standard", name: "Standard", tagline: "Budget-friendly, fully tracked", baseFee: 4.50, perKg: 1.80, fuelPct: 0.12 },
    { id: "express", name: "Express", tagline: "Fast, tracked, priority handling", baseFee: 9.00, perKg: 3.40, fuelPct: 0.15 },
    { id: "overnight", name: "Overnight", tagline: "Next-day delivery, signature on arrival", baseFee: 18.00, perKg: 6.50, fuelPct: 0.18 }
  ],

  promoCodes: [
    { code: "FREESHIP10", discountPct: 0.10, note: "10% off your shipping total" },
    { code: "WELCOME15", discountPct: 0.15, note: "15% off — first order" },
    { code: "SHOP5", discountPct: 0.05, note: "5% off — regular customers" }
  ],

  sampleShipments: [
    {
      id: "jakarta-parcel",
      label: "Small parcel to Jakarta — 1.2 kg",
      origin: "solok",
      zone: "jabodetabek",
      weight: 1.2,
      length: 20, width: 15, height: 10,
      courier: "standard",
      declaredValue: 45,
      insurance: false,
      promoCode: ""
    },
    {
      id: "singapore-box",
      label: "Heavy box to Singapore — 8 kg",
      origin: "solok",
      zone: "singapore",
      weight: 8,
      length: 50, width: 40, height: 35,
      courier: "express",
      declaredValue: 320,
      insurance: true,
      promoCode: "FREESHIP10"
    },
    {
      id: "sydney-gift",
      label: "Fragile gift to Sydney — 2.5 kg",
      origin: "solok",
      zone: "australia",
      weight: 2.5,
      length: 30, width: 25, height: 20,
      courier: "overnight",
      declaredValue: 120,
      insurance: true,
      promoCode: ""
    }
  ]
};
