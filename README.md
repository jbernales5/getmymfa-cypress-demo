# GetMyMFA + Cypress — E2E MFA Testing Demo

Automate SMS-based Multi-Factor Authentication (MFA) in your Cypress end-to-end tests using the [GetMyMFA](https://get.mymfa.io) API.

This project is the companion code for the blog post:
**[Automate MFA Testing with Cypress — Tutorial, Code & Best Practices](https://get.mymfa.io/blog/cypress-e2e-mfa)**

---

## How it works

1. Cypress opens the login page and submits credentials.
2. The app sends an MFA code by SMS to a **GetMyMFA virtual phone number**.
3. The test calls the GetMyMFA API (`cy.getMfaCode()`) to retrieve the code.
4. The test types the code into the MFA form and verifies login success.

No manual steps. No MFA disabled in test environments.

---

## Prerequisites

- **Node.js** 18+ installed
- A **GetMyMFA account** — [sign up for free](https://client.get.mymfa.io/signup) (trial includes a virtual number + API access)
- Your **API key** and **phone number ID** from the GetMyMFA dashboard

---

## Quick start

### 1. Clone the repo

```bash
git clone https://github.com/jbernales5/getmymfa-cypress-demo.git
cd getmymfa-cypress-demo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```env
GETMYMFA_PHONE_NUMBER_ID=your_phone_id_here
GETMYMFA_API_KEY=your_api_key_here
TEST_USER_EMAIL=your_test_email
TEST_USER_PASSWORD=your_test_password
```

> You can find your phone number ID by calling `GET /v1/phone-numbers` with your API key. See the [blog post](https://get.mymfa.io/blog/cypress-e2e-mfa) for details.

### 4. Run the test

**Headless (CI-friendly):**

```bash
npm test
```

**Interactive (Cypress UI):**

```bash
npm run cy:open
```

---

## Project structure

```
getmymfa-cypress-demo/
├── cypress/
│   ├── e2e/
│   │   └── mfa-login.cy.ts       ← The E2E test
│   └── support/
│       ├── commands.ts            ← Custom cy.getMfaCode() command
│       ├── e2e.ts                 ← Support file (loads commands)
│       └── index.d.ts             ← TypeScript types for custom commands
├── cypress.config.ts              ← Cypress config + env var loading
├── tsconfig.json
├── package.json
├── .env.example                   ← Template for your secrets
├── .gitignore
├── LICENSE
└── README.md
```

---

## Key files explained

### `cypress/support/commands.ts`

Defines a custom Cypress command `cy.getMfaCode()` that calls the GetMyMFA API using `cy.request()`:

```typescript
Cypress.Commands.add('getMfaCode', () => {
  const phoneId = Cypress.env('GETMYMFA_PHONE_NUMBER_ID')
  const apiKey = Cypress.env('GETMYMFA_API_KEY')

  return cy.request({
    method: 'GET',
    url: `https://programmatic-api.client.get.mymfa.io/v1/${phoneId}/mfa/latest`,
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
    },
  }).then((response) => {
    return response.body.mfaCode
  })
})
```

### `cypress/e2e/mfa-login.cy.ts`

The full test — logs in, fetches the MFA code, submits it, and asserts success:

```typescript
describe('Login with SMS-based MFA', () => {
  it('completes the full MFA login flow', () => {
    cy.visit('/login')
    cy.title().should('include', 'GetMyMFA')

    cy.get('[name="email"]').type(Cypress.env('TEST_USER_EMAIL'))
    cy.get('[name="password"]').type(Cypress.env('TEST_USER_PASSWORD'))
    cy.contains('button', 'Login').click()

    cy.contains('MFA Time').should('be.visible')

    cy.getMfaCode().then((mfaCode) => {
      cy.get('[name="mfaCode"]').type(mfaCode)
      cy.contains('button', 'Submit').click()
    })

    cy.contains('MFA code verified').should('be.visible')
  })
})
```

### `cypress.config.ts`

Loads `.env` variables into `Cypress.env()` via `setupNodeEvents`, so secrets never appear in code:

```typescript
import { defineConfig } from 'cypress'
import * as dotenv from 'dotenv'
dotenv.config()

export default defineConfig({
  e2e: {
    baseUrl: 'https://demo.mymfa.io',
    setupNodeEvents(on, config) {
      config.env = {
        ...config.env,
        GETMYMFA_PHONE_NUMBER_ID: process.env.GETMYMFA_PHONE_NUMBER_ID,
        GETMYMFA_API_KEY: process.env.GETMYMFA_API_KEY,
        TEST_USER_EMAIL: process.env.TEST_USER_EMAIL,
        TEST_USER_PASSWORD: process.env.TEST_USER_PASSWORD,
      }
      return config
    },
  },
})
```

---

## CI/CD

This project works out of the box in any CI environment. Set the four environment variables as secrets in your CI provider (GitHub Actions, GitLab CI, etc.) and run:

```bash
npx cypress run --spec cypress/e2e/mfa-login.cy.ts
```

Cypress runs headless by default with `cypress run` and automatically captures screenshots on failure.

---

## Adapting to your app

This demo targets `https://demo.mymfa.io`. To use it with your own application:

1. Change `baseUrl` in `cypress.config.ts` to your app's URL.
2. Update the selectors in `mfa-login.cy.ts` to match your login form.
3. Update the assertions to match your app's success indicators.

The `cy.getMfaCode()` command stays the same — it works with any app that sends SMS to a GetMyMFA virtual number.

---

## Resources

- [GetMyMFA website](https://get.mymfa.io)
- [Blog post: Cypress + MFA tutorial](https://get.mymfa.io/blog/cypress-e2e-mfa)
- [Blog post: Playwright + MFA tutorial](https://get.mymfa.io/blog/playwright-e2e-mfa)
- [Blog post: MFA testing challenges](https://get.mymfa.io/blog/test-automation-limits)
- [Cypress documentation](https://docs.cypress.io)

---

## License

MIT — see [LICENSE](./LICENSE).
