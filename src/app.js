/* Connects the page to the rules in loan.js. All text is written with textContent,
   so nothing typed by the user is ever treated as HTML. */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var fields = { amount: $("amount"), rate: $("rate"), period: $("period") };
  var unit = $("unit");

  var current = null;   // last valid calculation, or null
  var offers = [];      // saved comparison rows

  function setText(id, text) { $(id).textContent = text; }

  function clearFieldErrors() {
    Object.keys(fields).forEach(function (key) {
      setText(key + "-error", "");
      fields[key].removeAttribute("aria-invalid");
    });
  }

  function clearPosition() {
    setText("after-error", "");
    $("after").removeAttribute("aria-invalid");
    $("position-results").hidden = true;
    ["pos-balance", "pos-principal", "pos-interest"].forEach(function (id) { setText(id, ""); });
  }

  function clearResults() {
    current = null;
    $("results").hidden = true;
    $("schedule-card").hidden = true;
    $("stale-note").hidden = true;
    $("rounding-note").hidden = true;
    ["out-emi", "out-interest", "out-total"].forEach(function (id) { setText(id, ""); });
    $("schedule").tBodies[0].replaceChildren();
    $("schedule").tFoot.replaceChildren();
    setText("save-message", "");
    clearPosition();
  }

  function cell(tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    return el;
  }

  function renderSchedule(result) {
    var fmt = Loan.formatAmount;
    var frag = document.createDocumentFragment();
    result.rows.forEach(function (row) {
      var tr = document.createElement("tr");
      tr.append(cell("td", String(row.no)), cell("td", fmt(row.instalment)), cell("td", fmt(row.principal)),
        cell("td", fmt(row.interest)), cell("td", fmt(row.balance)));
      frag.appendChild(tr);
    });
    $("schedule").tBodies[0].replaceChildren(frag);
    var total = document.createElement("tr");
    total.append(cell("td", "Total"), cell("td", fmt(result.totalPayable)), cell("td", fmt(result.loan.amountPaisa)),
      cell("td", fmt(result.totalInterest)), cell("td", ""));
    $("schedule").tFoot.replaceChildren(total);
    $("rounding-note").hidden = !result.finalAdjusted;
    $("schedule-card").hidden = false;
  }

  function onCalculate(event) {
    event.preventDefault();
    clearResults();
    clearFieldErrors();
    var check = Loan.validateInputs({
      amount: fields.amount.value, rate: fields.rate.value, period: fields.period.value, unit: unit.value
    });
    var keys = Object.keys(check.errors);
    if (keys.length > 0) {
      keys.forEach(function (key) {
        setText(key + "-error", check.errors[key]);
        fields[key].setAttribute("aria-invalid", "true");
      });
      fields[keys[0]].focus();
      return;
    }
    var result;
    try {
      result = Loan.calculate(check.loan);
    } catch (err) {
      setText("amount-error", "Something went wrong with this calculation. Please check the values and try again.");
      return;
    }
    current = result;
    setText("out-emi", Loan.formatPKR(result.monthlyInstalment));
    setText("out-interest", Loan.formatPKR(result.totalInterest));
    setText("out-total", Loan.formatPKR(result.totalPayable));
    $("results").hidden = false;
    renderSchedule(result);
  }

  function onInputChanged() {
    if (current) $("stale-note").hidden = false;
  }

  function onReset() {
    clearResults();
    clearFieldErrors();
    Object.keys(fields).forEach(function (key) { fields[key].value = ""; });
    unit.value = "years";
    $("lender").value = "";
    $("after").value = "";
    fields.amount.focus();
  }

  function onShowPosition() {
    clearPosition();
    if (!current) {
      setText("after-error", "Calculate a loan first.");
      return;
    }
    var pos = Loan.positionAfter(current, $("after").value);
    if (pos.error) {
      setText("after-error", pos.error);
      $("after").setAttribute("aria-invalid", "true");
      return;
    }
    setText("pos-balance", Loan.formatPKR(pos.balance));
    setText("pos-principal", Loan.formatPKR(pos.principalPaid));
    setText("pos-interest", Loan.formatPKR(pos.interestPaid));
    $("position-results").hidden = false;
  }

  function renderOffers() {
    var body = $("compare").tBodies[0];
    var flags = Loan.lowestFlags(offers.map(function (o) { return o.result.totalPayable; }));
    var frag = document.createDocumentFragment();
    offers.forEach(function (offer, index) {
      var r = offer.result;
      var tr = document.createElement("tr");
      var nameCell = cell("td", offer.name);
      if (flags[index]) {
        tr.className = "best";
        var badge = cell("span", "Lowest total cost");
        badge.className = "badge";
        nameCell.appendChild(badge);
      }
      var remove = cell("button", "Remove");
      remove.type = "button";
      remove.setAttribute("aria-label", "Remove " + offer.name);
      remove.addEventListener("click", function () {
        offers.splice(index, 1);
        setText("save-message", "");
        renderOffers();
      });
      var actions = document.createElement("td");
      actions.appendChild(remove);
      tr.append(nameCell, cell("td", Loan.formatAmount(r.loan.amountPaisa)), cell("td", Loan.formatRate(r.loan.rateHundredths) + "%"),
        cell("td", r.loan.months + (r.loan.months === 1 ? " month" : " months")), cell("td", Loan.formatPKR(r.monthlyInstalment)),
        cell("td", Loan.formatPKR(r.totalInterest)), cell("td", Loan.formatPKR(r.totalPayable)), actions);
      frag.appendChild(tr);
    });
    body.replaceChildren(frag);
    $("compare-wrap").hidden = offers.length === 0;
    $("compare-empty").hidden = offers.length > 0;
  }

  function onSave() {
    setText("save-message", "");
    if (!current) {
      setText("save-message", "Calculate a valid loan first.");
      return;
    }
    if (offers.length >= Loan.MAX_OFFERS) {
      setText("save-message", "You can compare up to 3 offers. Remove one to add another.");
      return;
    }
    var name = $("lender").value.trim();
    if (name.length > Loan.MAX_NAME_LENGTH) {
      setText("save-message", "Lender name can have at most 40 characters.");
      return;
    }
    if (name === "") name = Loan.defaultOfferName(offers.map(function (o) { return o.name; }));
    offers.push({ name: name, result: current });
    $("lender").value = "";
    renderOffers();
  }

  // Save to comparison is outside the form, so a missing results section never blocks it.
  $("loan-form").addEventListener("submit", onCalculate);
  $("reset").addEventListener("click", onReset);
  $("save").addEventListener("click", onSave);
  $("show-position").addEventListener("click", onShowPosition);
  $("after").addEventListener("keydown", function (e) { if (e.key === "Enter") onShowPosition(); });
  $("lender").addEventListener("keydown", function (e) { if (e.key === "Enter") onSave(); });
  Object.keys(fields).forEach(function (key) { fields[key].addEventListener("input", onInputChanged); });
  unit.addEventListener("change", onInputChanged);

  window.addEventListener("error", function () {
    setText("amount-error", "Something went wrong on this page. Please reload it and try again.");
  });
})();
