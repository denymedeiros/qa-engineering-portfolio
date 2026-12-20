# Doora · Quality Engineering Case Study

[Portfolio home](../README.md) · [Web repository](https://github.com/doora-app/doora-web) · [Backend repository](https://github.com/doora-app/doora-backend) · [Mobile repository](https://github.com/doora-app/doora-mobile)

**Access:** Doora repositories and their pull requests are private. The links below require authorized GitHub access. This public case study contains no production source, credentials or customer records.

## Product and role

Doora is a cleaning-services marketplace with customer and provider iOS applications, a web admin console and Firebase backend services. My work spans quality engineering, automation and iOS development, including regression design, integration checks and CI troubleshooting.

## Test coverage by risk

| Area | Coverage documented in project | Tooling |
| --- | --- | --- |
| Web smoke | Landing page title, main heading and waitlist link | Playwright |
| Admin pricing | Authenticated opening, refresh, tab navigation, authoritative preview, validation and retry, independent loading states, duplicate requests, smaller viewport | Playwright |
| Web logic | Pricing preview and view models, service metadata, feature flag inspection | Vitest |
| Booking recovery | Ownership, rescheduling, slot locks, expiry and cleanup | Node.js tests, Firestore Emulator |
| Payment lifecycle | Authorization, deferred capture, retry and recovery rules | Backend tests, Stripe test mode |
| Mobile | Booking payment presentation and recovery UI, arrival and permissions | XCTest, iOS Simulator |
| BDD | Critical and booking scenarios for backend behavior | Cucumber, Firebase emulators |

This is scenario coverage. No repository-wide line or branch coverage percentage was verified for this case study. Test counts below are execution snapshots and can overlap.

## Selected recorded results

| Run | Recorded result | Evidence |
| --- | --- | --- |
| Web E2E foundation | 7 Vitest files, 32 tests passed in the recorded validation | [Web PR 42](https://github.com/doora-app/doora-web/pull/42) |
| Admin and pricing | 6 focused Vitest files, 23 tests passed | [Web PR 51](https://github.com/doora-app/doora-web/pull/51) |
| Auth setup | CI setup adjusted to start the local server and generate runtime storage state | [Web PR 52](https://github.com/doora-app/doora-web/pull/52) |
| Booking lifecycle | 40 focused expiration and lifecycle tests passed; emulator suite 2 passed, 1 route-dependent skipped | [Backend PR 126](https://github.com/doora-app/doora-backend/pull/126) |
| Arrival | 72 workflow/regression tests and 15 transaction/rules tests recorded | [Backend PR 124](https://github.com/doora-app/doora-backend/pull/124) |
| Booking recovery | 32 focused customer simulator tests passed; provider build and launch passed | [Mobile PR 227](https://github.com/doora-app/doora-mobile/pull/227) |

These results come from PR validation notes. The public documentation review did not rerun the private suites. Skipped tests are not counted as passed. No total unique-test count is inferred.

## Run web tests

Use an authorized checkout of the web repository on its development branch. Install Node.js 24 or the version required by the project.

~~~bash
cd doora-web
npm ci
npx playwright install chromium
npm run test:unit
npm run test:integration
~~~

For browser E2E, use the documented local development configuration. The authenticated pricing suite requires a provisioned DEV test account and local secret configuration. Follow the private [execution guide](https://github.com/doora-app/doora-web/blob/develop/docs/e2e-playwright-vscode.md) for setup. Never commit credentials or browser storage state.

~~~bash
npm run e2e:setup:dev
npm run test:e2e:pricing:dev
npm run test:e2e:report
~~~

The configured browser target is http://127.0.0.1:3000. The pricing workflow is restricted to the development environment. The runner manages the local Next.js server. Browser reports include traces on retry and failure screenshots according to the Playwright configuration.

## Run backend tests

From an authorized checkout, use Node.js 22 for the Functions package. Configure the Firebase emulators as described in the backend repository before emulator-dependent tests.

~~~bash
cd doora-backend/functions
npm ci
npm run test:pricing
npm run test:unit
npm run test:bookings
npm run test:emulator
~~~

For BDD, from the backend root with the required emulators running

~~~bash
npm run test:bdd:critical
npm run test:bdd:booking
npm run test:bdd
~~~

Use test-mode Stripe configuration only. Review repository scripts and environment requirements before running integration suites.

## Mobile validation

Open the authorized iOS project in Xcode, select the appropriate development scheme and simulator, and run the relevant XCTest targets with Product → Test. The booking recovery work includes presentation and visual test files. Simulator results depend on the selected scheme and build configuration.

## Quality risks and next improvements

- Record per-suite line and branch coverage with the relevant runner and publish only reviewed aggregate metrics.
- Keep authentication state ephemeral and redact traces before sharing.
- Extend recovery tests for expired sessions, concurrent retries and interrupted network responses.
- Track skipped scenarios separately and record the environment and reason for each skip.

## Further reading

[Web execution guide](https://github.com/doora-app/doora-web/blob/develop/docs/e2e-playwright-vscode.md) · [Playwright configuration](https://github.com/doora-app/doora-web/blob/develop/playwright.config.ts) · [Pricing scenarios](https://github.com/doora-app/doora-web/blob/develop/tests/e2e/pricing.spec.ts)

Private links are available to authorized reviewers. No production credentials, source code or private test artifacts are published here.
