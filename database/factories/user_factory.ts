import factory from '@adonisjs/lucid/factories'
import { FactoryContextContract } from '@adonisjs/lucid/types/factory'
import { DateTime } from 'luxon'
import string from '@adonisjs/core/helpers/string'

import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

export const UserFactory = factory
  .define(User, async ({ faker }: FactoryContextContract) => {
    const email = faker.internet.email().toLowerCase()
    return {
      full_name: faker.person.fullName(),
      email,
      username: email.split('@')[0],
      password: await hash.make(faker.internet.password()),
    }
  })
  // Email already verified: matches the state left behind by VerifyEmailService.
  .state('verified', (user) => {
    user.metadata = {
      email_verified: true,
      email_verification_token: null,
      email_verification_sent_at: null,
      email_verified_at: DateTime.now().toISO(),
    }
  })
  // Pending verification with the confirmation already sent: matches what
  // SendVerificationEmailService writes and what VerifyEmailService/resend expect.
  .state('pendingVerification', (user) => {
    user.metadata = {
      email_verified: false,
      email_verification_token: string.generateRandom(32),
      email_verification_sent_at: DateTime.now().toISO(),
      email_verified_at: null,
    }
  })
  .build()
