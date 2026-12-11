# Loan and EMI Calculator for Pakistani Borrowers

## What the app is and who it is for

A loan instalment (EMI) calculator that runs in a web browser. A person enters a loan amount in Pakistani rupees (PKR), an annual interest rate and a loan period. The app shows the monthly instalment, the total interest and the total amount repaid. It also shows the full month by month repayment schedule, lets the user check the balance after any number of instalments, and lets a borrower keep up to three offers side by side to compare them.

It is for two kinds of user, described in detail in `docs/app-roles.md`:

* **Borrower.** A person in Pakistan comparing loan quotes from banks or fintech lenders.
* **Loan Officer.** A lender's staff member who explains repayments to customers.

### Why I chose this calculator

I have worked for about ten years in payments, fraud and risk, so I know how lending and repayment products behave and where customers get confused. In Pakistan, people often collect loan quotes from several banks and fintech lenders, and the quotes differ in rate and period. Borrowers tend to compare the monthly instalment, but a lower monthly figure over a longer period can cost far more in total. I wanted a tool that puts the total cost of each quote side by side, in rupees and in plain language. It also needed to help a loan officer explain how each instalment splits between principal and interest.

A loan calculator also has real edge cases: zero interest, very long periods, very large amounts and bad input. That made it a good test of whether I could specify requirements precisely and check that an AI tool met them.

## Product documents

The three documents in `docs/` were written by me with the help of an AI assistant, which the assignment allows. I reviewed and edited them, and I am ready to explain any part of them. Statuses in `docs/user-stories.md` were set after testing the finished app: the automated tests below, plus checks of each acceptance criterion in the running app in a browser.

## Prerequisites

* A current version of Chrome, Edge, Firefox or Safari.
* Node.js 20 or newer, needed only for the optional tests and for the optional local web server.
* No accounts, API keys, paid services or internet connection are needed to run the app.

## Install and start

There is nothing to install. The app has no dependencies.

Option 1, open the file directly:

1. Open the `src` folder.
2. Double click `index.html`, or drag it into a browser window.

Option 2, serve it locally with Node.js 20 or newer:

```
npx serve src
```

Then open the address that the command prints, normally http://localhost:3000. (`npx` downloads `serve` the first time, so this option needs internet once. Option 1 never does.)

## How to run the tests

```
node --test
```

Run it from the project root. The file `tests/loan.test.js` has 7 tests. They check every reference figure in stories S-1, S-2, S-4, S-6 and S-7. They check every error message in S-5. They also check that the schedule always adds up, across several loans including the largest and the smallest. The comparison rules (the "Lowest total cost" mark and the default offer names) are tested as well. The tests cover the calculation and validation rules in `src/loan.js`, not the page itself.

## What the app does

The behaviour is specified in `docs/user-stories.md`, with an Implemented or Not implemented status for each story. The status shown there is the authoritative statement of what works.

Summary: S-1 to S-7 are Implemented. S-8 (download the schedule as CSV) and S-9 (effect of paying extra) are Not implemented.

## AI tool and model used

* Tool: Claude Code (Claude desktop app, Code tab)
* Model: Claude Opus 5.5 (claude-opus-5-5)
* Number of sessions: 1. The transcript is `transcripts/session-01.md`, exported with Claude Code's own `/export` command and left unedited. It contained no passwords, API keys or tokens, so nothing was removed.

## Code I changed by hand

I made no changes to the code by hand. All code was written by the AI tool.

## Assumptions

* Loans have a fixed interest rate, and interest is charged each month on the balance still owed. The monthly rate is the annual rate divided by 12.
* The result is an estimate for a conventional reducing balance loan. Islamic financing products such as Diminishing Musharakah or Murabaha, and variable rate loans, can be priced differently. Fees, taxes, insurance and processing charges are not included.
* Amounts are in PKR only. The loan amount must be from PKR 1,000 to PKR 1,000,000,000. The rate must be from 0 to 100 percent. The period must be a whole number from 1 to 480 months, or 1 to 40 years. These limits were my choice, and I wrote them down so that the app never has to guess.
* Money is rounded to the nearest paisa. The final instalment is adjusted so that the balance ends at exactly zero.
* Comparing offers with different loan amounts is allowed. The app compares total payable only, so the user should compare like with like.
* The app stores nothing. Saved offers are lost when the page is reloaded. No data leaves the user's device.
* Money is held internally as whole paisa, and monthly interest is calculated with exact integer arithmetic. Only the monthly instalment formula uses ordinary floating point, and its result is then rounded to the paisa.
* An offer saved without a lender name gets the lowest unused name: "Offer 1", "Offer 2" or "Offer 3".
* The "Inputs changed" note appears when the amount, rate, period or unit changes. It does not appear for the lender name or the instalment number, because they do not change the result.
* For extreme loans, such as PKR 1,000 at 100% over 480 months, the principal repaid each month is less than one paisa. The rounded interest can then repeat from one month to the next. See the note under S-6.

## Time spent

About 2 hours in total: about 45 minutes on the product documents, about 45 minutes working with the AI tool, and about 30 minutes on testing and packaging.

## Project layout

```
nasir-ahmad-calculator/
  README.md
  src/              the app
    index.html      the page
    styles.css      layout and colours
    loan.js         calculation and validation rules (no page code)
    app.js          connects the page to loan.js
  tests/
    loan.test.js    tests for node --test
  docs/
    app-roles.md
    jobs-to-be-done.md
    user-stories.md
  transcripts/      session exports
```

