/*
 * Loan and EMI calculation and validation rules.
 * No DOM access here, so the same file is used by the page and by the tests.
 * All money is held as BigInt paisa (1 rupee = 100 paisa) so that sums are exact.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.Loan = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var MIN_AMOUNT_PAISA = 100000n;          // PKR 1,000
  var MAX_AMOUNT_PAISA = 100000000000n;    // PKR 1,000,000,000
  var MAX_RATE_HUNDREDTHS = 10000n;        // 100.00 %
  var MAX_MONTHS = 480;

  var NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;

  /* Turn "1234.5" (already checked against NUMBER_PATTERN, not negative) into
     an integer count of hundredths, as a BigInt. */
  function toHundredths(text) {
    var parts = text.split(".");
    var fraction = (parts[1] || "").padEnd(2, "0");
    return BigInt(parts[0]) * 100n + BigInt(fraction);
  }

  function decimalPlaces(text) {
    var dot = text.indexOf(".");
    return dot === -1 ? 0 : text.length - dot - 1;
  }

  function isZero(text) {
    return /^-?0+(\.0+)?$/.test(text);
  }

  function validateAmount(raw) {
    var text = String(raw == null ? "" : raw).trim();
    if (text === "") return { error: "Enter the loan amount." };
    text = text.replace(/,/g, "");
    if (!NUMBER_PATTERN.test(text)) return { error: "Loan amount must be a number." };
    if (text.charAt(0) === "-" && !isZero(text)) return { error: "Loan amount cannot be negative." };
    if (isZero(text)) return { error: "Loan amount must be greater than zero." };
    if (decimalPlaces(text) > 2) return { error: "Loan amount can have at most 2 decimal places." };
    var paisa = toHundredths(text);
    if (paisa < MIN_AMOUNT_PAISA) return { error: "Loan amount must be at least PKR 1,000." };
    if (paisa > MAX_AMOUNT_PAISA) return { error: "Loan amount cannot be more than PKR 1,000,000,000." };
    return { value: paisa };
  }

  function validateRate(raw) {
    var text = String(raw == null ? "" : raw).trim();
    if (text === "") return { error: "Enter the annual interest rate." };
    if (!NUMBER_PATTERN.test(text)) return { error: "Interest rate must be a number." };
    if (text.charAt(0) === "-" && !isZero(text)) return { error: "Interest rate cannot be negative." };
    if (isZero(text)) return { value: 0n };
    if (decimalPlaces(text) > 2) return { error: "Interest rate can have at most 2 decimal places." };
    var hundredths = toHundredths(text);
    if (hundredths > MAX_RATE_HUNDREDTHS) return { error: "Interest rate cannot be more than 100%." };
    return { value: hundredths };
  }

  function validatePeriod(raw, unit) {
    var text = String(raw == null ? "" : raw).trim();
    if (text === "") return { error: "Enter the loan period." };
    if (!NUMBER_PATTERN.test(text)) return { error: "Loan period must be a number." };
    if (text.charAt(0) === "-" && !isZero(text)) return { error: "Loan period cannot be negative." };
    if (isZero(text)) return { error: "Loan period must be at least 1 month." };
    if (!/^\d+(\.0+)?$/.test(text)) return { error: "Loan period must be a whole number." };
    var whole = parseInt(text, 10);
    var months = unit === "months" ? whole : whole * 12;
    if (text.length > 6 || months > MAX_MONTHS) {
      return { error: "Loan period cannot be more than 40 years (480 months)." };
    }
    return { value: months };
  }

  /* Validate every field at once. Returns { errors: {field: message}, loan }. */
  function validateInputs(input) {
    var amount = validateAmount(input.amount);
    var rate = validateRate(input.rate);
    var period = validatePeriod(input.period, input.unit);
    var errors = {};
    if (amount.error) errors.amount = amount.error;
    if (rate.error) errors.rate = rate.error;
    if (period.error) errors.period = period.error;
    if (Object.keys(errors).length > 0) return { errors: errors, loan: null };
    return {
      errors: {},
      loan: { amountPaisa: amount.value, rateHundredths: rate.value, months: period.value }
    };
  }

  /* Monthly interest on a balance, rounded half up to the paisa, exactly.
     Monthly rate = (rateHundredths / 100) % / 12 = rateHundredths / 120000. */
  function monthlyInterest(balancePaisa, rateHundredths) {
    var numerator = balancePaisa * rateHundredths;
    var denominator = 120000n;
    return (numerator * 2n + denominator) / (denominator * 2n);
  }

  /* Standard EMI formula, rounded to the nearest paisa. */
  function monthlyInstalment(amountPaisa, rateHundredths, months) {
    if (rateHundredths === 0n) {
      var n = BigInt(months);
      return (amountPaisa * 2n + n) / (n * 2n);
    }
    var r = Number(rateHundredths) / 120000;
    var p = Number(amountPaisa);
    var emi = (p * r) / (1 - Math.pow(1 + r, -months));
    return BigInt(Math.round(emi));
  }

  /* Build the full schedule and totals. The last instalment clears the balance. */
  function calculate(loan) {
    var emi = monthlyInstalment(loan.amountPaisa, loan.rateHundredths, loan.months);
    var balance = loan.amountPaisa;
    var rows = [];
    var totalInterest = 0n;
    var totalPayable = 0n;
    for (var i = 1; i <= loan.months; i++) {
      var interest = monthlyInterest(balance, loan.rateHundredths);
      var principal;
      var instalment;
      if (i === loan.months) {
        principal = balance;
        instalment = principal + interest;
      } else {
        instalment = emi;
        principal = instalment - interest;
        if (principal > balance) { // safety: never go below zero
          principal = balance;
          instalment = principal + interest;
        }
      }
      balance -= principal;
      totalInterest += interest;
      totalPayable += instalment;
      rows.push({ no: i, instalment: instalment, principal: principal, interest: interest, balance: balance });
    }
    var last = rows[rows.length - 1];
    return {
      loan: loan,
      monthlyInstalment: emi,
      totalInterest: totalInterest,
      totalPayable: totalPayable,
      rows: rows,
      finalAdjusted: last.instalment !== emi
    };
  }

  /* Position after k instalments. Returns { error } or { balance, principalPaid, interestPaid }. */
  function positionAfter(result, raw) {
    var n = result.rows.length;
    var text = String(raw == null ? "" : raw).trim();
    var message = "Enter a whole number from 1 to " + n + ".";
    if (!/^\d+$/.test(text)) return { error: message };
    var k = parseInt(text, 10);
    if (k < 1 || k > n) return { error: message };
    var principalPaid = 0n;
    var interestPaid = 0n;
    for (var i = 0; i < k; i++) {
      principalPaid += result.rows[i].principal;
      interestPaid += result.rows[i].interest;
    }
    return { instalment: k, balance: result.rows[k - 1].balance, principalPaid: principalPaid, interestPaid: interestPaid };
  }

  /* "1234567.8" style BigInt paisa -> "1,234,567.80". */
  function formatAmount(paisa) {
    var negative = paisa < 0n;
    var abs = negative ? -paisa : paisa;
    var rupees = (abs / 100n).toString();
    var cents = (abs % 100n).toString().padStart(2, "0");
    var grouped = rupees.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (negative ? "-" : "") + grouped + "." + cents;
  }

  function formatPKR(paisa) {
    return "PKR " + formatAmount(paisa);
  }

  function formatRate(hundredths) {
    var whole = hundredths / 100n;
    var frac = hundredths % 100n;
    if (frac === 0n) return whole.toString();
    return (whole.toString() + "." + frac.toString().padStart(2, "0")).replace(/0$/, "");
  }

  /* Which saved offers have the lowest total payable. With one offer, none is marked. */
  function lowestFlags(totals) {
    if (totals.length < 2) return totals.map(function () { return false; });
    var min = totals.reduce(function (m, t) { return t < m ? t : m; });
    return totals.map(function (t) { return t === min; });
  }

  /* Smallest "Offer N" name not already used. */
  function defaultOfferName(existingNames) {
    for (var n = 1; ; n++) {
      if (existingNames.indexOf("Offer " + n) === -1) return "Offer " + n;
    }
  }

  return {
    MAX_OFFERS: 3,
    MAX_NAME_LENGTH: 40,
    lowestFlags: lowestFlags,
    defaultOfferName: defaultOfferName,
    validateAmount: validateAmount,
    validateRate: validateRate,
    validatePeriod: validatePeriod,
    validateInputs: validateInputs,
    monthlyInterest: monthlyInterest,
    monthlyInstalment: monthlyInstalment,
    calculate: calculate,
    positionAfter: positionAfter,
    formatAmount: formatAmount,
    formatPKR: formatPKR,
    formatRate: formatRate
  };
});
