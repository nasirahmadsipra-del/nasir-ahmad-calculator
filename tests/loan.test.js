// Run from the project root with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const Loan = require("../src/loan.js");

function run(amount, rate, period, unit) {
  const v = Loan.validateInputs({ amount, rate, period, unit: unit || "months" });
  assert.deepEqual(v.errors, {}, "expected valid input");
  return Loan.calculate(v.loan);
}
const pkr = Loan.formatPKR;
function within1(actualPaisa, expected) {
  const exp = BigInt(Math.round(expected * 100));
  const diff = actualPaisa > exp ? actualPaisa - exp : exp - actualPaisa;
  assert.ok(diff <= 100n, `${pkr(actualPaisa)} not within PKR 1.00 of ${expected}`);
}

test("S-1 monthly instalment reference figures", () => {
  assert.equal(pkr(run("1,000,000", "12", "12").monthlyInstalment), "PKR 88,848.79");
  assert.equal(pkr(run("500000", "15", "3", "years").monthlyInstalment), "PKR 17,332.66");
  assert.equal(pkr(run("1200000", "0", "24").monthlyInstalment), "PKR 50,000.00");
  assert.equal(pkr(run("1000", "12", "1").monthlyInstalment), "PKR 1,010.00");
  assert.equal(pkr(run("100000", "0.01", "12").monthlyInstalment), "PKR 8,333.78");
  assert.equal(pkr(run("1000000", "12", "10", "years").monthlyInstalment), "PKR 14,347.09");
  assert.equal(pkr(run("1000000", "12", "120").monthlyInstalment), "PKR 14,347.09");
  assert.equal(pkr(run("1000000", "12", "24").monthlyInstalment), "PKR 47,073.47");
});

test("S-1 / S-2 largest loan", () => {
  for (const [p, u] of [["480", "months"], ["40", "years"]]) {
    const r = run("1000000000", "12", p, u);
    within1(r.monthlyInstalment, 10084999.52);
    within1(r.totalInterest, 3840799751.81);
    within1(r.totalPayable, 4840799751.81);
    assert.equal(r.rows.length, 480);
    assert.equal(r.rows[479].balance, 0n);
    assert.doesNotMatch(pkr(r.totalPayable), /NaN|Infinity|undefined|e\+/);
  }
});

test("S-2 totals", () => {
  let r = run("1000000", "12", "12");
  assert.equal(pkr(r.totalInterest), "PKR 66,185.45");
  assert.equal(pkr(r.totalPayable), "PKR 1,066,185.45");
  r = run("2500000", "18.5", "5", "years");
  assert.equal(pkr(r.monthlyInstalment), "PKR 64,165.52");
  assert.equal(pkr(r.totalInterest), "PKR 1,349,931.43");
  assert.equal(pkr(r.totalPayable), "PKR 3,849,931.43");
  r = run("1200000", "0", "24");
  assert.equal(pkr(r.totalInterest), "PKR 0.00");
  assert.equal(pkr(r.totalPayable), "PKR 1,200,000.00");
  r = run("1000", "12", "1");
  assert.equal(pkr(r.totalInterest), "PKR 10.00");
  assert.equal(pkr(r.totalPayable), "PKR 1,010.00");
  r = run("1000000", "10", "24");
  assert.equal(pkr(r.monthlyInstalment), "PKR 46,144.93");
  assert.equal(pkr(r.totalPayable), "PKR 1,107,478.19");
  r = run("1000000", "12", "24");
  assert.equal(pkr(r.totalPayable), "PKR 1,129,763.31");
});

test("S-6 schedule rows and invariants", () => {
  const r = run("1000000", "12", "12");
  const a = Loan.formatAmount;
  assert.deepEqual([r.rows[0].instalment, r.rows[0].principal, r.rows[0].interest, r.rows[0].balance].map(a),
    ["88,848.79", "78,848.79", "10,000.00", "921,151.21"]);
  assert.deepEqual([r.rows[11].instalment, r.rows[11].principal, r.rows[11].interest, r.rows[11].balance].map(a),
    ["88,848.76", "87,969.07", "879.69", "0.00"]);
  assert.equal(r.finalAdjusted, true);

  const cases = [["1000000", "12", "12"], ["500000", "15", "36"], ["2500000", "18.5", "60"],
    ["1000000000", "12", "480"], ["1000", "100", "480"], ["123456.78", "33.33", "77"], ["1000", "12", "1"]];
  for (const c of cases) {
    const s = run(...c);
    let prev = s.loan.amountPaisa, sumI = 0n, sumP = 0n, sumN = 0n;
    s.rows.forEach((row, i) => {
      assert.equal(row.principal + row.interest, row.instalment);
      assert.equal(row.balance, prev - row.principal);
      assert.ok(row.balance >= 0n);
      if (i > 0) {
        // Strictly falls for realistic loans; for tiny extreme loans (PKR 1,000 at 100% over 480
        // months) principal per month rounds to under a paisa, so interest can repeat but never rise.
        const extreme = c[0] === "1000" && c[1] === "100";
        if (extreme) assert.ok(row.interest <= s.rows[i - 1].interest, `interest never rises ${c} row ${i + 1}`);
        else assert.ok(row.interest < s.rows[i - 1].interest, `interest falls ${c} row ${i + 1}`);
      }
      prev = row.balance; sumI += row.interest; sumP += row.principal; sumN += row.instalment;
    });
    assert.equal(prev, 0n);
    assert.equal(sumN, s.totalPayable);
    assert.equal(sumI, s.totalInterest);
    assert.equal(sumP, s.loan.amountPaisa);
    assert.equal(s.totalPayable, s.loan.amountPaisa + s.totalInterest);
  }

  const z = run("1200000", "0", "24");
  assert.equal(z.rows.length, 24);
  assert.ok(z.rows.every((row) => row.interest === 0n && row.principal === 5000000n));
  assert.equal(run("1000", "12", "1").rows.length, 1);
});

test("S-7 position after instalments", () => {
  const r = run("500000", "15", "36");
  const check = (k, b, p, i) => {
    const pos = Loan.positionAfter(r, k);
    assert.equal(pkr(pos.balance), b);
    assert.equal(pkr(pos.principalPaid), p);
    assert.equal(pkr(pos.interestPaid), i);
    assert.equal(pos.balance + pos.principalPaid, r.loan.amountPaisa);
  };
  check("12", "PKR 357,473.00", "PKR 142,527.00", "PKR 65,464.92");
  check("1", "PKR 488,917.34", "PKR 11,082.66", "PKR 6,250.00");
  check("36", "PKR 0.00", "PKR 500,000.00", "PKR 123,976.00");
  for (const bad of ["0", "37", "-3", "2.5", "abc", "", "  "]) {
    assert.deepEqual(Loan.positionAfter(r, bad), { error: "Enter a whole number from 1 to 36." });
  }
  const z = Loan.positionAfter(run("1200000", "0", "24"), "12");
  assert.equal(pkr(z.balance), "PKR 600,000.00");
  assert.equal(pkr(z.principalPaid), "PKR 600,000.00");
  assert.equal(pkr(z.interestPaid), "PKR 0.00");
});

test("S-5 validation messages", () => {
  const err = (amount, rate, period, unit) =>
    Loan.validateInputs({ amount, rate, period, unit: unit || "months" }).errors;
  const amountCases = {
    "": "Enter the loan amount.", "   ": "Enter the loan amount.",
    "abc": "Loan amount must be a number.", "1e5": "Loan amount must be a number.",
    "0": "Loan amount must be greater than zero.", "-50000": "Loan amount cannot be negative.",
    "999.99": "Loan amount must be at least PKR 1,000.",
    "1000000001": "Loan amount cannot be more than PKR 1,000,000,000.",
    "1000.123": "Loan amount can have at most 2 decimal places."
  };
  for (const [v, m] of Object.entries(amountCases)) assert.equal(err(v, "12", "12").amount, m, v);
  assert.deepEqual(err("1000", "12", "12"), {});
  assert.deepEqual(err("1000000000", "12", "12"), {});

  const rateCases = {
    "": "Enter the annual interest rate.", "abc": "Interest rate must be a number.",
    "-1": "Interest rate cannot be negative.", "100.01": "Interest rate cannot be more than 100%.",
    "12.345": "Interest rate can have at most 2 decimal places."
  };
  for (const [v, m] of Object.entries(rateCases)) assert.equal(err("1000", v, "12").rate, m, v);
  assert.deepEqual(err("1000", "100", "12"), {});
  assert.deepEqual(err("1000", "0", "12"), {});

  const periodCases = {
    "": "Enter the loan period.", "0": "Loan period must be at least 1 month.",
    "-5": "Loan period cannot be negative.", "2.5": "Loan period must be a whole number.",
    "481": "Loan period cannot be more than 40 years (480 months)."
  };
  for (const [v, m] of Object.entries(periodCases)) assert.equal(err("1000", "12", v).period, m, v);
  assert.equal(err("1000", "12", "41", "years").period, "Loan period cannot be more than 40 years (480 months).");
  assert.deepEqual(err("1000", "12", "480"), {});
  assert.deepEqual(err("1000", "12", "40", "years"), {});

  const many = err("abc", "-1", "0");
  assert.equal(Object.keys(many).length, 3);
});

test("comparison helpers", () => {
  assert.deepEqual(Loan.lowestFlags([5n]), [false]);
  assert.deepEqual(Loan.lowestFlags([5n, 7n]), [true, false]);
  assert.deepEqual(Loan.lowestFlags([7n, 7n]), [true, true]);
  assert.equal(Loan.defaultOfferName([]), "Offer 1");
  assert.equal(Loan.defaultOfferName(["Offer 1", "Bank A"]), "Offer 2");
  assert.equal(Loan.defaultOfferName(["Offer 1", "Offer 3"]), "Offer 2");
});
