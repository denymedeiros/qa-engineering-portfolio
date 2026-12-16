# Denise Bosanko · QA Engineering Portfolio

[![Booking checks](https://github.com/denymedeiros/qa-engineering-portfolio/actions/workflows/tests.yml/badge.svg)](https://github.com/denymedeiros/qa-engineering-portfolio/actions/workflows/tests.yml)
[LinkedIn](https://www.linkedin.com/in/denise-bosanko/) · [GitHub](https://github.com/denymedeiros)

I test the moments when a user and a server disagree about what just happened. This portfolio documents my quality engineering work and includes independent, runnable examples with synthetic data.

## Doora · Quality Engineering Case Study

I develop and test a marketplace spanning iOS customer and provider apps, a web admin interface and backend services. My work includes Playwright E2E, API and emulator tests, mobile regression and payment recovery.

[Explore the Doora case study and runnable API lab](doora-case-study/README.md)

The case study summarizes work on private project repositories. The public lab is an independent simulation and contains no production code or credentials.

## 🎟️ Last Seat · Independent demonstration — · Playwright + TypeScript

**The cinema issues a ticket, but the confirmation never reaches the browser. Should the customer try again?**

Yes, if the retry represents the same purchase. The browser keeps a request key in session storage. The server checks for an existing receipt **before** checking availability. That order matters because the original purchase already took the last seat.

[Read the tests](booking.spec.ts) · [Inspect the API](server.cjs) · [Explore the UI](index.html) · [View CI runs](https://github.com/denymedeiros/qa-engineering-portfolio/actions)

### Test strategy

| Risk | Experiment | Evidence required |
| --- | --- | --- |
| Invalid order consumes stock | Omit the request key | HTTP 400 and one seat still available |
| Overselling | Race 12 buyers for A12 | One 201, eleven 409s, zero remaining |
| Duplicate receipts | Send three concurrent requests with one key | One creation, two replays, identical receipts |
| Stale availability | Another buyer wins after page load | Sold-out message and disabled button |
| Double submission | Double-click Reserve | Exactly one POST and a confirmed seat |
| Lost confirmation | Drop a committed response, reload at 390 × 844 and retry | HTTP 200 and the original receipt ID |

### Run locally

Use Node.js 24 and npm. All test data is synthetic. Each test starts a fresh server on a random loopback port.

```sh
npm install
npx playwright install chromium
npm test
```

- Run only the API checks with `npm test -- --grep "API"`.
- Explore the demo with `npm start` at http://127.0.0.1:4173. Restart the server to reset inventory.
- Download **booking-report** from a completed Actions run for the HTML report. Failed browser checks retain their traces for seven days.

### Why the fault injection matters

Aborting before the request reaches the server tests a different failure. Here, Playwright forwards the order, records the server’s receipt and then interrupts delivery. The final assertion compares receipt IDs. A success message alone could hide a second purchase.

**Try a mutation:** in a local copy, move the sold-out check above the replay check in `server.cjs`. Run the suite again. Both retry scenarios should fail, while different buyers still cannot oversell the seat.

### Scope

This is an independent demonstration with one seat, one Node.js process and in-memory storage. The mobile scenario uses a Chromium viewport. It does not exercise a native device, distributed locking or a payment network. No credentials or private product code are required.
