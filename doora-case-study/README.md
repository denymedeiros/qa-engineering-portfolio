# Doora | Quality Engineering Case Study

**Role:** Independent Quality Engineer & iOS Developer  
**Scope:** Mobile customer and provider journeys, web administration and backend services  
**Tools used on the project:** SwiftUI, XCTest, Playwright, TypeScript, Firebase, Firestore Emulator, BDD, Stripe

Doora is a cleaning-services marketplace in development. I work across the customer and provider apps, the administration interface and backend workflows. This case study describes my approach to testing the product. The accompanying lab is an independently written simulation using synthetic data.

## Web automation

I established a Playwright E2E workflow with test configuration, fixtures, a page-object foundation and a landing-page smoke test. Subsequent work added pricing and administration scenarios and authenticated setup in CI.

- Check pricing inputs and displayed results across the admin workflow.
- Prepare authenticated browser state at runtime and keep credentials out of source control.
- Validate environment configuration before running tests so missing credentials produce actionable failures.

## API and backend quality

I test booking lifecycle transitions, access control, scheduling and payment recovery using focused tests and the Firestore Emulator. Scenarios cover an interrupted authentication flow, expired authorizations, repeated requests and cleanup of reserved capacity. Stripe test-mode behavior is part of the integration scope.

## Mobile quality

I validate customer and provider flows with focused simulator tests. Booking recovery and arrival checks cover unavailable feature flags, location permissions, timeouts and user-facing error states.

## Selected evidence

- Web E2E setup and pricing scenarios were added to the project. The web work also addressed CI authentication setup.
- A documented booking recovery run passed 32 focused customer iOS simulator tests. A provider build and launch also passed.
- A documented backend run passed 40 focused expiration and booking lifecycle tests. The emulator suite included two passing scenarios and one route-dependent skipped scenario.

These figures describe individual development runs. They are not a coverage percentage or a claim that every scenario passed in every environment. Source repositories are private, so the internal reports are not linked here.

## Try the independent lab

The lab models a generic booking that requires additional payment authentication. It uses an in-memory local API and synthetic identities. It contains no Doora source code, real payments, credentials or customer data.

From the portfolio root:

```sh
npm install
npm test -- doora-case-study
```

The API tests exercise access isolation, replay, expiration and concurrent rescheduling. The existing GitHub Actions workflow also discovers these tests. The lab does not reproduce Firebase security rules or Stripe behavior and makes no external calls.
