import { inject } from '@adonisjs/core'
import { HttpContext } from '@adonisjs/core/http'
import UsersRepository from '#repositories/users_repository'
import IUser from '#interfaces/user_interface'
import User from '#models/user'
import ForbiddenException from '#exceptions/forbidden_exception'

@inject()
export default class CreateUserService {
  constructor(private userRepository: UsersRepository) {}

  async run(payload: IUser.CreatePayload) {
    const { auth } = HttpContext.getOrFail()
    const actor = auth.user

    // A new user must always be scoped to the creating admin's organization so it
    // never leaks across tenants. If an organization was passed explicitly, it has
    // to match the admin's own — an admin cannot create users for another company.
    const organizationId = this.resolveOrganizationId(payload, actor)

    return this.userRepository.create({ ...payload, organization_id: organizationId })
  }

  private resolveOrganizationId(
    payload: IUser.CreatePayload,
    actor: User | undefined
  ): number | null {
    const actorOrganizationId = actor?.organization_id ?? null

    if (payload.organization_id != null && payload.organization_id !== actorOrganizationId) {
      throw new ForbiddenException('You cannot create a user outside your organization')
    }

    return actorOrganizationId
  }
}
