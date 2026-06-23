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

    // Send verification email, mirroring the public sign-up flow so admin-created
    // users don't get stuck permanently "unverified" (KAN-2).
    await this.sendVerificationEmailService.handle(user)

    return user
  }
}
