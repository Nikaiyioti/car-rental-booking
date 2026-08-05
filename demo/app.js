/**
 * app.js
 * -----------------------------------------------------------------------
 * ცოცხალი დემო ბრაუზერისთვის. ლოგიკურად იმეორებს src/*.ts-ში აღწერილ
 * OOP სტრუქტურას (BaseRental → ShortTermRental / LongTermRental) და
 * მონაცემთა დაცვის სქემას (Omit-ზე დაფუძნებული სანიტიზაცია),
 * უბრალოდ ვანილურ JS-ში, რომ HTML-ს პირდაპირ გაეშვას.
 * -----------------------------------------------------------------------
 */

(() => {
  "use strict";

  /* ============ 1. OOP: BaseRental & შვილობილი კლასები ============ */

  class BaseRental {
    constructor(bookingId, dailyRate, days) {
      if (this.constructor === BaseRental) {
        throw new Error("BaseRental აბსტრაქტული კლასია — პირდაპირ ინსტანცირება არ ხდება.");
      }
      this.bookingId = bookingId;
      this.dailyRate = dailyRate;
      this.days = days;
    }

    getBaseTotal() {
      return this.dailyRate * this.days;
    }

    // "abstract" — შვილობილმა კლასებმა უნდა გადააწერონ
    calculateFinalPrice() {
      throw new Error("calculateFinalPrice() უნდა გადააწეროს შვილობილმა კლასმა.");
    }

    getPriceBreakdown() {
      throw new Error("getPriceBreakdown() უნდა გადააწეროს შვილობილმა კლასმა.");
    }
  }

  class ShortTermRental extends BaseRental {
    static FLEXIBILITY_SURCHARGE_RATE = 0.15;
    static FLEXIBILITY_THRESHOLD_DAYS = 3;

    calculateFinalPrice() {
      return this.getPriceBreakdown().finalPrice;
    }

    getPriceBreakdown() {
      const baseTotal = this.getBaseTotal();
      if (this.days < ShortTermRental.FLEXIBILITY_THRESHOLD_DAYS) {
        const surcharge = Math.round(baseTotal * ShortTermRental.FLEXIBILITY_SURCHARGE_RATE);
        return {
          baseTotal,
          adjustmentLabel: "მოქნილობის საკომისიო (+15%)",
          adjustmentAmount: surcharge,
          finalPrice: Math.round(baseTotal + surcharge),
          kind: "surcharge",
        };
      }
      return {
        baseTotal,
        adjustmentLabel: "დამატებითი გადასახადის გარეშე",
        adjustmentAmount: 0,
        finalPrice: Math.round(baseTotal),
        kind: "neutral",
      };
    }
  }

  class LongTermRental extends BaseRental {
    static TIERS = [
      { minDays: 30, discount: 0.25 },
      { minDays: 14, discount: 0.15 },
      { minDays: 7, discount: 0.08 },
    ];

    resolveDiscountRate() {
      const tier = LongTermRental.TIERS.find((t) => this.days >= t.minDays);
      return tier ? tier.discount : 0;
    }

    calculateFinalPrice() {
      return this.getPriceBreakdown().finalPrice;
    }

    getPriceBreakdown() {
      const baseTotal = this.getBaseTotal();
      const discountRate = this.resolveDiscountRate();
      const discountAmount = Math.round(baseTotal * discountRate);
      return {
        baseTotal,
        adjustmentLabel:
          discountRate > 0
            ? `ხანგრძლივი ქირავნობის ფასდაკლება (-${Math.round(discountRate * 100)}%)`
            : "ფასდაკლების გარეშე",
        adjustmentAmount: -discountAmount,
        finalPrice: Math.round(baseTotal - discountAmount),
        kind: discountRate > 0 ? "discount" : "neutral",
      };
    }
  }

  function createRental(bookingId, dailyRate, days) {
    return days >= 7
      ? new LongTermRental(bookingId, dailyRate, days)
      : new ShortTermRental(bookingId, dailyRate, days);
  }

  /* ============ 2. მონაცემთა დაცვა: Omit-ის იმიტაცია ============ */

  function toPublicSafeConfirmation(booking) {
    const { insurancePolicyToken, companyBalance, client, ...rest } = booking;
    const { licenseSeries, ...publicClient } = client;
    return { ...rest, client: publicClient };
  }

  /* ============ 3. UI STATE ============ */

  const state = { mode: "individual" };

  const els = {
    switchBtns: document.querySelectorAll(".switchboard__btn"),
    corporateRows: document.querySelectorAll(".corporate-only"),
    startDate: document.getElementById("startDate"),
    endDate: document.getElementById("endDate"),
    daysReadout: document.getElementById("daysReadout"),
    rentalTypeHint: document.getElementById("rentalTypeHint"),
    gaugeFill: document.getElementById("gaugeFill"),
    bdBase: document.getElementById("bdBase"),
    bdAdjustLabel: document.getElementById("bdAdjustLabel"),
    bdAdjust: document.getElementById("bdAdjust"),
    bdFinal: document.getElementById("bdFinal"),
    plateIdText: document.getElementById("plateIdText"),
    switchHighlight: document.getElementById("switchHighlight"),
    form: document.getElementById("bookingForm"),
    tkBookingId: document.getElementById("tkBookingId"),
    tkClientName: document.getElementById("tkClientName"),
    tkContact: document.getElementById("tkContact"),
    tkCompanyRow: document.getElementById("tkCompanyRow"),
    tkCompany: document.getElementById("tkCompany"),
    tkVehicle: document.getElementById("tkVehicle"),
    tkPeriod: document.getElementById("tkPeriod"),
    tkBalanceRow: document.getElementById("tkBalanceRow"),
  };

  // საწყისი თარიღები (დღეს / +5 დღე), მოსაწარმოებელი დემოსთვის
  const today = new Date();
  const inFive = new Date(today.getTime() + 5 * 86400000);
  els.startDate.value = today.toISOString().slice(0, 10);
  els.endDate.value = inFive.toISOString().slice(0, 10);

  /* ============ 4. MODE SWITCH ============ */

  els.switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      els.switchBtns.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      state.mode = btn.dataset.mode;
      els.corporateRows.forEach((row) => {
        row.hidden = state.mode !== "corporate";
      });
      els.tkCompanyRow.hidden = state.mode !== "corporate";
      els.tkBalanceRow.hidden = state.mode !== "corporate";
      els.switchHighlight.style.transform =
        state.mode === "corporate" ? "translateX(100%)" : "translateX(0%)";
      recompute();
    });
  });

  /* ============ 5. GAUGE MAPPING (non-linear, matches tick positions) ============ */

  function daysToGaugePercent(days) {
    const points = [
      { d: 0, p: 0 },
      { d: 3, p: 10 },
      { d: 7, p: 23 },
      { d: 14, p: 46 },
      { d: 30, p: 100 },
    ];
    if (days <= 0) return 0;
    if (days >= 30) return 100;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (days >= a.d && days <= b.d) {
        const ratio = (days - a.d) / (b.d - a.d);
        return a.p + ratio * (b.p - a.p);
      }
    }
    return 0;
  }

  /* ============ 6. RECOMPUTE (live, on every input change) ============ */

  function currentDays() {
    const start = new Date(els.startDate.value);
    const end = new Date(els.endDate.value);
    const diff = Math.ceil((end.getTime() - start.getTime()) / 86400000);
    return Number.isFinite(diff) && diff > 0 ? diff : 0;
  }

  function fmt(n) {
    return `${n.toLocaleString("ka-GE")} ₾`;
  }

  function recompute() {
    const days = currentDays();
    const dailyRate = Number(document.getElementById("dailyRate").value) || 0;

    els.daysReadout.textContent = `${days} დღე`;
    els.gaugeFill.style.width = `${daysToGaugePercent(days)}%`;

    if (days === 0) {
      els.rentalTypeHint.textContent = "აირჩიეთ ან შეასწორეთ თარიღები";
      els.bdBase.textContent = "— ₾";
      els.bdAdjust.textContent = "— ₾";
      els.bdFinal.textContent = "— ₾";
      return;
    }

    const rental = createRental("PENDING", dailyRate, days);
    const breakdown = rental.getPriceBreakdown();
    const rentalClassName = rental.constructor.name;

    els.rentalTypeHint.innerHTML = `class: <strong style="color:var(--teal)">${rentalClassName}</strong>`;
    els.bdBase.textContent = fmt(breakdown.baseTotal);
    els.bdAdjustLabel.textContent = breakdown.adjustmentLabel;
    els.bdAdjust.textContent =
      (breakdown.adjustmentAmount > 0 ? "+" : breakdown.adjustmentAmount < 0 ? "−" : "") +
      fmt(Math.abs(breakdown.adjustmentAmount));
    els.bdAdjust.style.color =
      breakdown.kind === "surcharge" ? "var(--coral)" : breakdown.kind === "discount" ? "var(--teal)" : "var(--text-dim)";
    els.bdFinal.textContent = fmt(breakdown.finalPrice);
  }

  [els.startDate, els.endDate, document.getElementById("dailyRate")].forEach((el) =>
    el.addEventListener("input", recompute)
  );

  /* ============ 7. SUBMIT → build booking, sanitize, render JSON + plate ============ */

  let bookingCounter = 1024;

  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const days = currentDays();
    if (days <= 0) return;

    bookingCounter += 1;
    const bookingId = `BK-${bookingCounter}`;

    const client = {
      fullName: document.getElementById("fullName").value || "—",
      phone: document.getElementById("phone").value || "—",
      email: document.getElementById("email").value || "—",
      licenseSeries: document.getElementById("licenseSeries").value || "—",
    };

    const booking = {
      bookingId,
      client,
      vehicleId: "VH-TOYOTA-RAV4-014",
      startDate: els.startDate.value,
      endDate: els.endDate.value,
      insurancePolicyToken: document.getElementById("insuranceToken").value || "—",
      ...(state.mode === "corporate"
        ? {
            companyName: document.getElementById("companyName").value || "—",
            companyBalance: Number(document.getElementById("companyBalance").value) || 0,
          }
        : {}),
    };

    const publicConfirmation = toPublicSafeConfirmation(booking);

    // plate readout
    els.plateIdText.textContent = bookingId;

    // ბილეთის ვიზუალური შევსება — მხოლოდ public (სანიტიზებული) მონაცემებით.
    // licenseSeries / insurancePolicyToken / companyBalance საერთოდ არ არსებობს
    // publicConfirmation ობიექტში — ისინი Omit-ით უკვე მოცილებულია ზემოთ.
    els.tkBookingId.textContent = publicConfirmation.bookingId;
    els.tkClientName.textContent = publicConfirmation.client.fullName;
    els.tkContact.textContent = `${publicConfirmation.client.phone} · ${publicConfirmation.client.email}`;
    els.tkVehicle.textContent = publicConfirmation.vehicleId;
    els.tkPeriod.textContent = `${publicConfirmation.startDate} → ${publicConfirmation.endDate}`;

    if (state.mode === "corporate") {
      els.tkCompany.textContent = publicConfirmation.companyName;
    }

    document.getElementById("ticket").classList.add("ticket--filled");
    recompute();
  });

  /* ============ INITIAL RENDER ============ */
  recompute();
})();
