import { inject } from '@adonisjs/core'
import UsersRepository from '#repositories/users_repository'
import SendVerificationEmailService from '#services/users/send_verification_email_service'
import IUser from '#interfaces/user_interface'

@inject()
export default class CreateUserService {
  constructor(
    private userRepository: UsersRepository,
    private sendVerificationEmailService: SendVerificationEmailService
  ) {}

  async run(payload: IUser.CreatePayload) {
    const user = await this.userRepository.create(payload)

    // Send the verification email just like the public sign-up flow, so admin-created
    // users aren't left permanently stuck as "unverified" with no way to verify (KAN-2).
    await this.sendVerificationEmailService.handle(user)

    return user
  }
}
