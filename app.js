// Built by @frenkiofficial — https://github.com/frenkiofficial
// Pure pricing logic first (testable in Node), DOM wiring at the bottom.
// Every top-level name here is prefixed SC_ so it can never clash with data.js.
// Calculation order (fixed, shown in the breakdown):
//   base fee + weight charge -> fuel surcharge -> insurance -> subtotal
//   -> promo discount -> total. Chargeable weight = max(actual, volumetric),
//   volumetric = L x W x H / 5000.

function SC_round(n) {
  return Math.round(n * 100) / 100;
}

function SC_findOrigin(id) {
  return SHIPPING_DATA.origins.find(function (o) { return o.id === id; }) || SHIPPING_DATA.origins[0];
}

function SC_findZone(id) {
  return SHIPPING_DATA.zones.find(function (z) { return z.id === id; }) || SHIPPING_DATA.zones[0];
}

function SC_findCourier(id) {
  return SHIPPING_DATA.couriers.find(function (c) { return c.id === id; }) || SHIPPING_DATA.couriers[0];
}

function SC_findPromo(code) {
  if (!code) return null;
  const clean = String(code).trim().toUpperCase();
  if (!clean) return null;
  return SHIPPING_DATA.promoCodes.find(function (p) { return p.code === clean; }) || null;
}

function SC_volumetricWeight(length, width, height) {
  const l = parseFloat(length) || 0;
  const w = parseFloat(width) || 0;
  const h = parseFloat(height) || 0;
  if (l <= 0 || w <= 0 || h <= 0) return 0;
  return SC_round((l * w * h) / SHIPPING_DATA.volumetricDivisor);
}

function SC_chargeableWeight(actual, length, width, height) {
  const a = Math.max(0.1, Math.min(30, parseFloat(actual) || 0.1));
  const v = SC_volumetricWeight(length, width, height);
  return { actual: SC_round(a), volumetric: v, chargeable: SC_round(Math.max(a, v)) };
}

function SC_calcCourier(courierId, sel) {
  const courier = SC_findCourier(courierId);
  const zone = SC_findZone(sel.zone);
  const origin = SC_findOrigin(sel.origin);
  const weights = SC_chargeableWeight(sel.weight, sel.length, sel.width, sel.height);
  const promo = SC_findPromo(sel.promoCode);

  const baseFee = SC_round(courier.baseFee);
  const weightCharge = SC_round(courier.perKg * weights.chargeable * zone.multiplier * origin.factor);
  const fuel = SC_round((baseFee + weightCharge) * courier.fuelPct);
  const insuranceFee = sel.insurance
    ? SC_round((parseFloat(sel.declaredValue) || 0) * SHIPPING_DATA.insuranceRate)
    : 0;
  const subtotal = SC_round(baseFee + weightCharge + fuel + insuranceFee);
  const discount = promo ? SC_round(subtotal * promo.discountPct) : 0;
  const total = SC_round(subtotal - discount);

  return {
    courierId: courier.id,
    courierName: courier.name,
    baseFee: baseFee,
    weightCharge: weightCharge,
    fuel: fuel,
    fuelPct: courier.fuelPct,
    insuranceFee: insuranceFee,
    subtotal: subtotal,
    discount: discount,
    discountPct: promo ? promo.discountPct : 0,
    total: total,
    days: zone.days[courier.id],
    weights: weights,
    zoneLabel: zone.label,
    originLabel: origin.label,
    promoCode: promo ? promo.code : null
  };
}

function SC_calcAll(sel) {
  const results = SHIPPING_DATA.couriers.map(function (c) { return SC_calcCourier(c.id, sel); });
  let cheapest = results[0];
  results.forEach(function (r) { if (r.total < cheapest.total) cheapest = r; });
  const selected = SC_calcCourier(sel.courier, sel);
  return {
    results: results,
    cheapestId: cheapest.courierId,
    selected: selected,
    weights: selected.weights
  };
}

function SC_formatMoney(n) {
  return "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function SC_daysLabel(days) {
  return days + (days === 1 ? " business day" : " business days");
}

// ---- App state (single prefixed object, no stray globals) ----
const SC_state = {
  origin: "solok",
  zone: "jabodetabek",
  weight: 1.2,
  length: 20,
  width: 15,
  height: 10,
  courier: "standard",
  declaredValue: 45,
  insurance: false,
  promoCode: "",
  promoApplied: false
};

// ---- DOM wiring (skipped in Node, where document is undefined) ----
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("DOMContentLoaded", function () {
    const SC_originEl = document.getElementById("scOrigin");
    const SC_zoneEl = document.getElementById("scZone");
    const SC_weightEl = document.getElementById("scWeight");
    const SC_lengthEl = document.getElementById("scLength");
    const SC_widthEl = document.getElementById("scWidth");
    const SC_heightEl = document.getElementById("scHeight");
    const SC_courierEl = document.getElementById("scCouriers");
    const SC_insuranceEl = document.getElementById("scInsurance");
    const SC_valueEl = document.getElementById("scDeclaredValue");
    const SC_promoEl = document.getElementById("scPromo");
    const SC_promoMsg = document.getElementById("scPromoMsg");
    const SC_originNote = document.getElementById("scOriginNote");
    const SC_weightNote = document.getElementById("scWeightNote");
    const SC_breakdownEl = document.getElementById("scBreakdown");
    const SC_totalEl = document.getElementById("scTotal");
    const SC_totalNote = document.getElementById("scTotalNote");
    const SC_compareEl = document.getElementById("scCompare");
    const SC_summaryEl = document.getElementById("scSummary");

    function SC_currentSelection() {
      return {
        origin: SC_state.origin,
        zone: SC_state.zone,
        weight: SC_state.weight,
        length: SC_state.length,
        width: SC_state.width,
        height: SC_state.height,
        courier: SC_state.courier,
        declaredValue: SC_state.declaredValue,
        insurance: SC_state.insurance,
        promoCode: SC_state.promoApplied ? SC_state.promoCode : ""
      };
    }

    function SC_render() {
      const sel = SC_currentSelection();
      const calc = SC_calcAll(sel);
      const q = calc.selected;
      const w = q.weights;

      // Weight summary
      SC_weightNote.textContent =
        "Actual " + w.actual.toFixed(2) + " kg · Volumetric " + w.volumetric.toFixed(2) +
        " kg (" + (SC_state.length || 0) + " × " + (SC_state.width || 0) + " × " + (SC_state.height || 0) +
        " cm ÷ 5000) · Chargeable " + w.chargeable.toFixed(2) + " kg";
      SC_summaryEl.textContent =
        q.courierName + " · " + q.originLabel + " → " + q.zoneLabel + " · Est. delivery " +
        SC_daysLabel(q.days) + " · Chargeable weight " + w.chargeable.toFixed(2) + " kg";

      // Breakdown table
      SC_breakdownEl.innerHTML = "";
      function SC_addRow(label, amount, negative, muted) {
        const tr = document.createElement("tr");
        if (muted) tr.className = "adj";
        tr.innerHTML = "<td colspan='2'>" + label + "</td><td class='num'>" +
          (negative ? "−" : "") + SC_formatMoney(amount) + "</td>";
        SC_breakdownEl.appendChild(tr);
      }
      SC_addRow("Base fee (" + q.courierName + ")", q.baseFee, false, false);
      SC_addRow("Weight charge — " + w.chargeable.toFixed(2) + " kg × " +
        SC_formatMoney(SC_findCourier(q.courierId).perKg) + " × zone " +
        SC_findZone(sel.zone).multiplier.toFixed(2) + " × origin " +
        SC_findOrigin(sel.origin).factor.toFixed(2), q.weightCharge, false, true);
      SC_addRow("Fuel surcharge (" + Math.round(q.fuelPct * 100) + "%)", q.fuel, false, true);
      if (q.insuranceFee) SC_addRow("Insurance (2% of " + SC_formatMoney(SC_state.declaredValue) + ")", q.insuranceFee, false, true);
      SC_addRow("Subtotal", q.subtotal, false, false);
      if (q.discount) SC_addRow("Promo " + q.promoCode + " (−" + Math.round(q.discountPct * 100) + "%)", q.discount, true, false);

      SC_totalEl.textContent = SC_formatMoney(q.total);
      SC_totalNote.textContent = q.courierName + " to " + q.zoneLabel + " — arrives in " +
        SC_daysLabel(q.days) + ".";

      // Comparison table
      SC_compareEl.innerHTML = "";
      calc.results.forEach(function (r) {
        const tr = document.createElement("tr");
        const isCheapest = r.courierId === calc.cheapestId;
        const isSelected = r.courierId === SC_state.courier;
        if (isCheapest) tr.className = "cheapest";
        if (isSelected) tr.classList.add("selected-row");
        tr.dataset.scCourierRow = r.courierId;
        tr.innerHTML =
          "<td><strong>" + r.courierName + "</strong>" +
          (isCheapest ? ' <span class="pill">Cheapest</span>' : "") +
          "<br><span class='muted small'>" + SC_daysLabel(r.days) + "</span></td>" +
          "<td class='num'>" + SC_formatMoney(r.baseFee) + "</td>" +
          "<td class='num'>" + SC_formatMoney(r.weightCharge) + "</td>" +
          "<td class='num'>" + SC_formatMoney(r.fuel) + "</td>" +
          "<td class='num'><strong>" + SC_formatMoney(r.total) + "</strong></td>";
        SC_compareEl.appendChild(tr);
      });

      return calc;
    }

    // Origin select
    SHIPPING_DATA.origins.forEach(function (o) {
      const opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = o.label + " (×" + o.factor.toFixed(2) + ")";
      SC_originEl.appendChild(opt);
    });
    SC_originEl.value = SC_state.origin;
    SC_originNote.textContent = SC_findOrigin(SC_state.origin).note;
    SC_originEl.addEventListener("change", function () {
      SC_state.origin = SC_originEl.value;
      SC_originNote.textContent = SC_findOrigin(SC_state.origin).note;
      SC_render();
    });

    // Destination select, grouped by region
    ["Domestic", "International"].forEach(function (region) {
      const group = document.createElement("optgroup");
      group.label = region;
      SHIPPING_DATA.zones.filter(function (z) { return z.region === region; }).forEach(function (z) {
        const opt = document.createElement("option");
        opt.value = z.id;
        opt.textContent = z.label + " (×" + z.multiplier.toFixed(2) + ")";
        group.appendChild(opt);
      });
      SC_zoneEl.appendChild(group);
    });
    SC_zoneEl.value = SC_state.zone;
    SC_zoneEl.addEventListener("change", function () {
      SC_state.zone = SC_zoneEl.value;
      SC_render();
    });

    // Package inputs
    function SC_readNumber(el, fallback) {
      const v = parseFloat(el.value);
      return isNaN(v) ? fallback : v;
    }
    SC_weightEl.addEventListener("input", function () {
      SC_state.weight = Math.max(0.1, Math.min(30, SC_readNumber(SC_weightEl, 0.1)));
      SC_render();
    });
    [[SC_lengthEl, "length"], [SC_widthEl, "width"], [SC_heightEl, "height"]].forEach(function (pair) {
      pair[0].addEventListener("input", function () {
        SC_state[pair[1]] = Math.max(0, SC_readNumber(pair[0], 0));
        SC_render();
      });
    });

    // Courier radio cards
    SHIPPING_DATA.couriers.forEach(function (c) {
      const label = document.createElement("label");
      label.className = "courier-card";
      label.innerHTML =
        '<input type="radio" name="scCourier" value="' + c.id + '"' + (c.id === SC_state.courier ? " checked" : "") + ">" +
        "<span><strong>" + c.name + "</strong><small>" + c.tagline + "</small>" +
        "<small class='rates'>Base " + SC_formatMoney(c.baseFee) + " · " + SC_formatMoney(c.perKg) +
        "/kg · fuel " + Math.round(c.fuelPct * 100) + "%</small></span>";
      SC_courierEl.appendChild(label);
    });
    SC_courierEl.addEventListener("change", function (e) {
      const radio = e.target.closest('input[name="scCourier"]');
      if (!radio) return;
      SC_state.courier = radio.value;
      SC_render();
    });

    // Insurance + declared value
    SC_valueEl.disabled = !SC_state.insurance;
    SC_insuranceEl.addEventListener("change", function () {
      SC_state.insurance = SC_insuranceEl.checked;
      SC_valueEl.disabled = !SC_state.insurance;
      SC_render();
    });
    SC_valueEl.addEventListener("input", function () {
      SC_state.declaredValue = Math.max(0, SC_readNumber(SC_valueEl, 0));
      SC_render();
    });

    // Promo code
    document.getElementById("scApplyPromo").addEventListener("click", function () {
      const code = SC_promoEl.value.trim();
      const promo = SC_findPromo(code);
      if (!code) {
        SC_state.promoApplied = false;
        SC_state.promoCode = "";
        SC_promoMsg.textContent = "";
        SC_promoMsg.className = "";
      } else if (promo) {
        SC_state.promoApplied = true;
        SC_state.promoCode = promo.code;
        SC_promoMsg.textContent = "Code applied — " + promo.note + ".";
        SC_promoMsg.className = "promo-ok";
      } else {
        SC_state.promoApplied = false;
        SC_state.promoCode = "";
        SC_promoMsg.textContent = "That code is not valid. Try FREESHIP10, WELCOME15, or SHOP5.";
        SC_promoMsg.className = "promo-bad";
      }
      SC_render();
    });
    SC_promoEl.addEventListener("input", function () {
      if (!SC_promoEl.value.trim()) {
        SC_state.promoApplied = false;
        SC_state.promoCode = "";
        SC_promoMsg.textContent = "";
        SC_promoMsg.className = "";
        SC_render();
      }
    });

    // Comparison rows are clickable — they select that courier
    document.getElementById("scCompare").addEventListener("click", function (e) {
      const row = e.target.closest("[data-sc-courier-row]");
      if (!row) return;
      SC_state.courier = row.dataset.scCourierRow;
      SC_courierEl.querySelectorAll('input[name="scCourier"]').forEach(function (r) {
        r.checked = r.value === SC_state.courier;
      });
      SC_render();
    });

    // Sample shipments
    document.getElementById("scSampleButtons").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-sc-sample]");
      if (!btn) return;
      const sample = SHIPPING_DATA.sampleShipments.find(function (s) { return s.id === btn.dataset.scSample; });
      if (!sample) return;
      SC_state.origin = sample.origin;
      SC_state.zone = sample.zone;
      SC_state.weight = sample.weight;
      SC_state.length = sample.length;
      SC_state.width = sample.width;
      SC_state.height = sample.height;
      SC_state.courier = sample.courier;
      SC_state.declaredValue = sample.declaredValue;
      SC_state.insurance = sample.insurance;
      SC_state.promoCode = sample.promoCode;
      SC_state.promoApplied = !!sample.promoCode;

      SC_originEl.value = sample.origin;
      SC_zoneEl.value = sample.zone;
      SC_weightEl.value = sample.weight;
      SC_lengthEl.value = sample.length;
      SC_widthEl.value = sample.width;
      SC_heightEl.value = sample.height;
      SC_insuranceEl.checked = sample.insurance;
      SC_valueEl.disabled = !sample.insurance;
      SC_valueEl.value = sample.declaredValue;
      SC_promoEl.value = sample.promoCode;
      SC_originNote.textContent = SC_findOrigin(sample.origin).note;
      const promo = SC_findPromo(sample.promoCode);
      SC_promoMsg.textContent = promo ? "Code applied — " + promo.note + "." : "";
      SC_promoMsg.className = promo ? "promo-ok" : "";
      SC_courierEl.querySelectorAll('input[name="scCourier"]').forEach(function (r) {
        r.checked = r.value === sample.courier;
      });
      SC_render();
    });

    SC_render();
  });
}
