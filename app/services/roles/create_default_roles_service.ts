import { inject } from '@adonisjs/core'
import RolesRepository from '#repositories/roles_repository'
import IRole from '#interfaces/role_interface'
import { ModelAttributes } from '@adonisjs/lucid/types/model'
import Role from '#models/role'
import { TransactionClientContract } from '@adonisjs/lucid/types/database'

export const AvailableRoles = [
  { name: 'Root', slug: IRole.Slugs.ROOT },
  { name: 'Admin', slug: IRole.Slugs.ADMIN },
  { name: 'User', slug: IRole.Slugs.USER },
  { name: 'Guest', slug: IRole.Slugs.GUEST },
  { name: 'Editor', slug: IRole.Slugs.EDITOR },
] as ModelAttributes<Role>[]

@inject()
export default class CreateDefaultRolesService {
  constructor(private rolesRepository: RolesRepository) {}

  /**
   * Create the default set of roles. When an organizationId is provided the
   * roles are scoped to that organization, so each tenant owns its own set of
   * profiles. Without it, the global template roles (organization_id = null)
   * are created. The lookup is keyed by (organization_id, slug) to stay
   * idempotent per organization.
   */
  async run(trx?: TransactionClientContract, organizationId?: number) {
    const options = trx ? { client: trx } : undefined

    for (const role of AvailableRoles) {
      const query = Role.query(options).where('slug', role.slug)

      if (organizationId !== undefined) {
        query.where('organization_id', organizationId)
      } else {
        query.whereNull('organization_id')
      }

      const existing = await query.first()
      if (!existing) {
        await this.rolesRepository.create(
          { ...role, organization_id: organizationId ?? null },
          options
        )
      }
    }
  }
}
