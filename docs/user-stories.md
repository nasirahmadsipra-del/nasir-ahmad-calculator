# User Stories with Acceptance Criteria

Every story names the job it serves, and every job in jobs-to-be-done.md names its role.

**Status values.** This is a pre build draft, so every story currently reads "Planned, verify after build". After the app is built and tested by hand, each story is changed to exactly "Implemented" or "Not implemented", based only on what the running app does. S-8 and S-9 are future stories and are already marked "Not implemented".

## Conventions used in the criteria

**Screen elements.** The criteria use these names. If the built app uses different wording, the criteria are updated after the build so that they match the real app.

* Fields: Loan amount (PKR), Annual interest rate (%), Loan period (a number plus a unit choice of Years or Months), Lender name (optional), After instalment number.
* Buttons: Calculate, Reset, Save to comparison, Remove (one per saved offer), Show position.
* Results: Monthly instalment, Total interest, Total payable, the repayment schedule table, the position results (Balance remaining, Principal repaid so far, Interest paid so far) and the comparison table.

**Money display.** Every rupee amount is shown as "PKR", a space, thousands separators and exactly two decimal places, for example "PKR 88,848.79".

**Calculation rules.** The rate is fixed. Interest each month is the balance owed multiplied by the annual rate divided by 12, rounded to the nearest paisa. The Monthly instalment is the standard EMI formula rounded to the nearest paisa. When the rate is 0 it is the loan amount divided by the number of months, rounded. The final instalment is adjusted so that the balance ends at exactly PKR 0.00, so it can differ slightly from the others. Total payable is the sum of all instalments. Fees, taxes and insurance are not included.

**Input limits.** Loan amount: PKR 1,000 to PKR 1,000,000,000, at most 2 decimal places, commas allowed. Annual interest rate: 0 to 100, at most 2 decimal places. Loan period: a whole number from 1 to 480 months, or 1 to 40 years.

**Reference figures.** Expected figures below were worked out separately with an independent calculation using exact decimal arithmetic, not taken from the app. Figures for very large amounts are accepted within PKR 1.00 of the stated value.

---

## S-1 Monthly instalment

**Story.** As a Borrower, I want to enter a loan amount, an interest rate and a loan period and see my monthly instalment, so that I can see what each quote would cost me every month.

**Serves job:** J-1 (role: Borrower)

**Status:** Implemented

**Acceptance criteria**

1. Given the page has just opened, when I enter Loan amount 1,000,000, Annual interest rate 12 and Loan period 12 with unit Months and press Calculate, then Monthly instalment shows "PKR 88,848.79".
2. Given Loan amount 500,000, rate 15 and period 3 with unit Years, when I press Calculate, then Monthly instalment shows "PKR 17,332.66".
3. Given Loan amount 1,200,000, rate 0 and period 24 Months, when I press Calculate, then Monthly instalment shows "PKR 50,000.00" and no error is shown (zero interest is valid).
4. Given Loan amount 1,000, rate 12 and period 1 Month (smallest amount and shortest period), when I press Calculate, then Monthly instalment shows "PKR 1,010.00".
5. Given Loan amount 100,000, rate 0.01 (smallest non zero rate) and period 12 Months, when I press Calculate, then Monthly instalment shows "PKR 8,333.78".
6. Given Loan amount 1,000,000,000 (largest amount), rate 12 and period 480 Months (longest period), when I press Calculate, then Monthly instalment shows "PKR 10,084,999.52" within PKR 1.00, and no figure on the page shows "NaN", "Infinity", "undefined" or exponent notation such as "e+".
7. Given the same inputs as criterion 6 but with period 40 and unit Years, when I press Calculate, then the same figures appear as in criterion 6.
8. Given I type the amount as "1,000,000" with commas, when I press Calculate with rate 12 and 12 Months, then the result is the same as for "1000000".
9. Given my computer has no internet connection, when I open the page and press Calculate with valid values, then results appear exactly as when online.
10. Given a result is showing, when I press Calculate again with changed valid values, then the old figures are fully replaced by the new ones and none of the old figures remain.

## S-2 Total interest and total payable

**Story.** As a Borrower, I want to see the total interest and the total amount I would repay, so that I can compare what quotes cost over the whole loan and not just per month.

**Serves job:** J-1 (role: Borrower)

**Status:** Implemented

**Acceptance criteria**

1. Given Loan amount 1,000,000, rate 12 and period 12 Months, when I press Calculate, then Total interest shows "PKR 66,185.45" and Total payable shows "PKR 1,066,185.45".
2. Given Loan amount 2,500,000, rate 18.5 and period 5 Years, when I press Calculate, then Monthly instalment shows "PKR 64,165.52", Total interest shows "PKR 1,349,931.43" and Total payable shows "PKR 3,849,931.43".
3. Given Loan amount 1,200,000, rate 0 and period 24 Months, when I press Calculate, then Total interest shows "PKR 0.00" and Total payable shows "PKR 1,200,000.00".
4. Given any valid input, when I press Calculate, then Total payable equals the loan amount plus Total interest, to the paisa.
5. Given Loan amount 1,000,000,000, rate 12 and period 480 Months, when I press Calculate, then Total interest shows "PKR 3,840,799,751.81" and Total payable shows "PKR 4,840,799,751.81", each within PKR 1.00.
6. Given a result is showing, when I look at the results area, then I see the text "Estimate only. Your lender's offer letter is the binding figure."
7. Given Loan amount 1,000, rate 12 and period 1 Month, when I press Calculate, then Total interest shows "PKR 10.00" and Total payable shows "PKR 1,010.00".

## S-3 Compare up to three offers

**Story.** As a Borrower, I want to save calculated offers next to each other and see which one costs the least in total, so that I can choose between lenders without writing numbers down.

**Serves job:** J-1 (role: Borrower)

**Status:** Implemented

**Acceptance criteria**

1. Given a result is showing for Loan amount 1,000,000, rate 12 and 12 Months, when I type "Bank A" in Lender name and press Save to comparison, then the comparison table shows one row for "Bank A" with amount 1,000,000.00, rate 12%, period 12 months, Monthly instalment "PKR 88,848.79", Total interest "PKR 66,185.45" and Total payable "PKR 1,066,185.45".
2. Given Bank A is saved, when I calculate Loan amount 1,000,000, rate 10 and 24 Months (Monthly instalment "PKR 46,144.93", Total payable "PKR 1,107,478.19"), name it "Bank B" and save it, then the table shows two rows, and Bank A is marked "Lowest total cost" while Bank B is not.
3. Given two saved offers with exactly the same Total payable, when the table is shown, then both rows are marked "Lowest total cost".
4. Given exactly one offer is saved, when the table is shown, then no row is marked "Lowest total cost".
5. Given I leave Lender name empty, when I save the first, second and third offers, then they are named "Offer 1", "Offer 2" and "Offer 3" in that order.
6. Given three offers are saved, when I press Save to comparison again, then I see the message "You can compare up to 3 offers. Remove one to add another." and the table still holds the same three rows.
7. Given three offers are saved, when I press Remove on the second row, then that row disappears, the other two keep their order, the "Lowest total cost" mark is recalculated for the remaining rows, and I can then save a new offer.
8. Given I have not calculated yet, or my last Calculate produced an error, when I press Save to comparison, then I see the message "Calculate a valid loan first." and no row is added.
9. Given I type 41 characters in Lender name, when I press Save to comparison, then I see the message "Lender name can have at most 40 characters." and no row is added.
10. Given I type "<b>Bank</b>" as the Lender name, when I save, then the table shows the characters exactly as typed, "<b>Bank</b>", as plain text with no formatting applied and no script run.
11. Given a result is showing and I have then edited a field without pressing Calculate, when I press Save to comparison, then the saved row matches the results currently shown and not the unsaved edits.
12. Given offers are saved, when I enter an invalid value and press Calculate, then the error messages appear, the saved offers remain unchanged, and I can correct the value and carry on.

## S-4 Change the figures and start again

**Story.** As a Borrower, I want to change the amount, rate or period and recalculate, and to clear everything when I want to start over, so that I can try different loans until I find a monthly repayment that fits my budget.

**Serves job:** J-2 (role: Borrower)

**Status:** Implemented

**Acceptance criteria**

1. Given a result is showing for Loan amount 1,000,000, rate 12 and 12 Months, when I change the period to 24 and press Calculate, then Monthly instalment shows "PKR 47,073.47" and Total payable shows "PKR 1,129,763.31".
2. Given Loan amount 1,000,000 and rate 12, when I calculate once with period 10 and unit Years and once with period 120 and unit Months, then both calculations show Monthly instalment "PKR 14,347.09".
3. Given a result is showing, when I change any field without pressing Calculate, then the results stay visible and the page also shows the note "Inputs changed. Press Calculate to update." until I press Calculate.
4. Given a result is showing, when I change the rate to 0 and press Calculate, then the zero interest figures appear with no error and no leftover figures from the earlier calculation.
5. Given any combination of inputs, results, schedule, position results and error messages is showing, when I press Reset, then all input fields are empty, the unit is back to Years, and no results, schedule, position results or error messages are shown.
6. Given offers are saved in the comparison table, when I press Reset, then the saved offers remain.
7. Given I have pressed Reset, when I enter valid values and press Calculate, then the results are correct and show nothing from before the reset.

## S-5 Clear messages for input that makes no sense

**Story.** As a Borrower, I want a plain message when a value I typed cannot describe a real loan, so that I never base a decision on a wrong figure.

**Serves job:** J-3 (role: Borrower)

**Status:** Implemented

**Acceptance criteria**

For every criterion below, "I see the message" means the message appears next to the field it is about, in plain words, and no results are shown for that calculation.

1. Given Loan amount is empty (or only spaces), when I press Calculate, then I see "Enter the loan amount."
2. Given Loan amount is "abc" or "1e5", when I press Calculate, then I see "Loan amount must be a number."
3. Given Loan amount is 0, when I press Calculate, then I see "Loan amount must be greater than zero."
4. Given Loan amount is -50000, when I press Calculate, then I see "Loan amount cannot be negative."
5. Given Loan amount is 999.99 (just below the minimum), when I press Calculate, then I see "Loan amount must be at least PKR 1,000."
6. Given Loan amount is exactly 1,000 and the other fields are valid, when I press Calculate, then there is no error and a result appears.
7. Given Loan amount is 1,000,000,001 (just above the maximum), when I press Calculate, then I see "Loan amount cannot be more than PKR 1,000,000,000."
8. Given Loan amount is exactly 1,000,000,000 and the other fields are valid, when I press Calculate, then there is no error and a result appears.
9. Given Loan amount is 1000.123, when I press Calculate, then I see "Loan amount can have at most 2 decimal places."
10. Given Annual interest rate is empty, when I press Calculate, then I see "Enter the annual interest rate."
11. Given Annual interest rate is "abc", when I press Calculate, then I see "Interest rate must be a number."
12. Given Annual interest rate is -1, when I press Calculate, then I see "Interest rate cannot be negative."
13. Given Annual interest rate is 100.01, when I press Calculate, then I see "Interest rate cannot be more than 100%."
14. Given Annual interest rate is exactly 100 and the other fields are valid, when I press Calculate, then there is no error and a result appears.
15. Given Annual interest rate is 12.345, when I press Calculate, then I see "Interest rate can have at most 2 decimal places."
16. Given Loan period is empty, when I press Calculate, then I see "Enter the loan period."
17. Given Loan period is 0, when I press Calculate, then I see "Loan period must be at least 1 month."
18. Given Loan period is -5, when I press Calculate, then I see "Loan period cannot be negative."
19. Given Loan period is 2.5, when I press Calculate, then I see "Loan period must be a whole number."
20. Given Loan period is 481 with unit Months, or 41 with unit Years, when I press Calculate, then I see "Loan period cannot be more than 40 years (480 months)."
21. Given Loan period is exactly 480 Months or exactly 40 Years and the other fields are valid, when I press Calculate, then there is no error and a result appears.
22. Given more than one field is invalid, when I press Calculate, then each invalid field shows its own message at the same time.
23. Given error messages are showing, when I correct every invalid field and press Calculate, then all error messages disappear and the correct results appear.
24. Given a valid result is showing, when I change a field to an invalid value and press Calculate, then the old results, schedule and position results disappear and are not left on screen beside the error.
25. Given any invalid input, when I press Calculate, then the page does not freeze, does not reload, and never shows "NaN", "Infinity" or "undefined" anywhere.

## S-6 Month by month repayment schedule

**Story.** As a Loan Officer, I want to see every instalment split into principal and interest with the balance after each one, so that I can show a customer exactly how their repayments reduce what they owe.

**Serves job:** J-5 (role: Loan Officer)

**Status:** Implemented

**Acceptance criteria**

1. Given Loan amount 1,000,000, rate 12 and 12 Months, when I press Calculate, then a schedule table appears with the columns No., Instalment, Principal, Interest and Balance, and 12 rows.
2. Given the schedule from criterion 1, when I read row 1, then it shows Instalment 88,848.79, Principal 78,848.79, Interest 10,000.00 and Balance 921,151.21.
3. Given the schedule from criterion 1, when I read row 12, then it shows Instalment 88,848.76, Principal 87,969.07, Interest 879.69 and Balance 0.00.
4. Given any schedule, when I read any row, then Principal plus Interest equals Instalment, and Balance equals the previous row's Balance minus Principal (row 1 uses the loan amount).
5. Given any schedule, when I read the last row, then Balance shows exactly 0.00.
6. Given any schedule, when I read the Interest column from top to bottom with a rate above 0, then the Interest in each row is lower than in the row before.
7. Given any schedule, when I read the totals row, then the total Instalment equals Total payable, the total Interest equals Total interest, and the total Principal equals the loan amount.
8. Given the final instalment differs from the others because of rounding, when the schedule is shown, then I see the note "The final instalment is adjusted for rounding so the balance ends at zero."
9. Given Loan amount 1,200,000, rate 0 and 24 Months, when I press Calculate, then the schedule has 24 rows, every Interest value is 0.00 and every Principal value is 50,000.00.
10. Given period 1 Month, when I press Calculate, then the schedule has exactly 1 row.
11. Given Loan amount 1,000,000,000, rate 12 and 480 Months, when I press Calculate, then the schedule shows all 480 rows without cutting any off, the page stays usable by scrolling, and the last Balance is 0.00.
12. Given a schedule is showing, when I press Calculate with an invalid value, then the schedule disappears and does not remain beside the error message.

*Note on criterion 6.* It holds for realistic loans. For extreme inputs such as PKR 1,000 at 100% over 480 months, the principal repaid each month is less than one paisa. After rounding to the paisa, the interest can then repeat from one row to the next. It never rises.

## S-7 Where do I stand after a number of instalments

**Story.** As a Loan Officer, I want to enter a number of instalments already paid and see the balance remaining and the principal and interest paid so far, so that I can answer a customer's question about their position straight away.

**Serves job:** J-6 (role: Loan Officer)

**Status:** Implemented

**Acceptance criteria**

1. Given a calculated loan of 500,000, rate 15 and 36 Months, when I enter 12 in After instalment number and press Show position, then I see Balance remaining "PKR 357,473.00", Principal repaid so far "PKR 142,527.00" and Interest paid so far "PKR 65,464.92".
2. Given the same loan, when I enter 1, then I see Balance remaining "PKR 488,917.34", Principal repaid so far "PKR 11,082.66" and Interest paid so far "PKR 6,250.00".
3. Given the same loan, when I enter 36 (the last instalment), then I see Balance remaining "PKR 0.00", Principal repaid so far "PKR 500,000.00" and Interest paid so far "PKR 123,976.00".
4. Given the same loan, when I enter 0, 37, -3, 2.5, "abc" or leave it empty, then I see "Enter a whole number from 1 to 36." and no position results are shown.
5. Given I have not calculated a loan yet, or my last Calculate had errors, when I press Show position, then I see "Calculate a loan first."
6. Given a calculated loan of 1,200,000, rate 0 and 24 Months, when I enter 12, then I see Balance remaining "PKR 600,000.00", Principal repaid so far "PKR 600,000.00" and Interest paid so far "PKR 0.00".
7. Given position results are showing, when I press Calculate with a different loan period, then the old position results disappear and I must press Show position again.
8. Given an error message is showing for After instalment number, when I enter a valid number and press Show position, then the error disappears and the position results appear.
9. Given position results are showing, then the Balance remaining shown matches the Balance in the same row of the schedule, and Principal repaid so far plus Balance remaining equals the loan amount.

## S-8 Download the schedule as a file (future)

**Story.** As a Loan Officer, I want to download the repayment schedule as a CSV file, so that I can give the customer a written record to take home.

**Serves job:** J-7 (role: Loan Officer)

**Status:** Not implemented

**Acceptance criteria (for when it is built)**

1. Given a schedule is showing, when I press Download CSV, then a file is saved whose first line holds the column names and which has one line per instalment.
2. Given no valid result is showing, when I press Download CSV, then I see "Calculate a loan first." and no file is saved.
3. Given a schedule of 480 rows, when I download it, then the file contains all 480 rows and its totals match the screen.

## S-9 See the effect of paying extra (future)

**Story.** As a Borrower, I want to enter an extra amount I can pay each month and see how much interest and how many months it would save, so that I can decide whether to repay early.

**Serves job:** J-4 (role: Borrower)

**Status:** Not implemented

**Acceptance criteria (for when it is built)**

1. Given a calculated loan, when I enter an extra monthly payment greater than zero and press Calculate, then I see the new number of months, the interest saved and the new Total payable, and the interest saved is greater than zero when the rate is above 0.
2. Given an extra payment of 0, when I press Calculate, then the figures are the same as without any extra payment.
3. Given an extra payment larger than the loan balance, when I press Calculate, then the loan is shown as repaid in the first month and no negative balance appears.
4. Given I enter a negative or non numeric extra payment, when I press Calculate, then I see a clear message and no result is shown.

---

## Summary of statuses (update after build)

| Story | Job | Role | Status |
| :-- | :-- | :-- | :-- |
| S-1 Monthly instalment | J-1 | Borrower | Implemented |
| S-2 Total interest and total payable | J-1 | Borrower | Implemented |
| S-3 Compare up to three offers | J-1 | Borrower | Implemented |
| S-4 Change the figures and start again | J-2 | Borrower | Implemented |
| S-5 Clear messages for input that makes no sense | J-3 | Borrower | Implemented |
| S-6 Month by month repayment schedule | J-5 | Loan Officer | Implemented |
| S-7 Position after a number of instalments | J-6 | Loan Officer | Implemented |
| S-8 Download the schedule as a file | J-7 | Loan Officer | Not implemented |
| S-9 See the effect of paying extra | J-4 | Borrower | Not implemented |
