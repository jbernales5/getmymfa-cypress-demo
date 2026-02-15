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
