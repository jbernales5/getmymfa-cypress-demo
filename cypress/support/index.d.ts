declare namespace Cypress {
  interface Chainable {
    /**
     * Fetches the latest MFA code from the GetMyMFA API.
     * Requires GETMYMFA_PHONE_NUMBER_ID and GETMYMFA_API_KEY
     * to be set in Cypress environment variables.
     *
     * @example
     * cy.getMfaCode().then((code) => {
     *   cy.get('[name="mfaCode"]').type(code)
     * })
     */
    getMfaCode(): Chainable<string>
  }
}
