describe('Login with SMS-based MFA', () => {
  it('completes the full MFA login flow', () => {
    // Navigate to the demo login page
    cy.visit('/login')
    cy.title().should('include', 'GetMyMFA')

    // Fill in login fields and start sign-in
    cy.get('[name="email"]').type(Cypress.env('TEST_USER_EMAIL'))
    cy.get('[name="password"]').type(Cypress.env('TEST_USER_PASSWORD'))
    cy.contains('button', 'Login').click()

    // Ensure MFA prompt is visible
    cy.contains('MFA Time').should('be.visible')

    // Fetch MFA code via GetMyMFA API and submit it
    cy.getMfaCode().then((mfaCode) => {
      cy.get('[name="mfaCode"]').type(mfaCode)
      cy.contains('button', 'Submit').click()
    })

    // Confirm login succeeded
    cy.contains('MFA code verified').should('be.visible')
  })
})
