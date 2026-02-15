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
