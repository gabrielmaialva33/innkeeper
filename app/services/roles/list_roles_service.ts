import { inject } from '@adonisjs/core'
import { ModelQueryBuilderContract } from '@adonisjs/lucid/types/model'

import RolesRepository from '#repositories/roles_repository'
import Role from '#models/role'

@inject()
export default class ListRolesService {
  constructor(private rolesRepository: RolesRepository) {}

  async run(options?: { page?: number; perPage?: number; organizationId?: number | null }) {
    const organizationId = options?.organizationId

    // Roles are scoped per organization. A tenant admin must only see the roles
    // of its own organization; a super admin without an organization (null) is
    // allowed to see every role.
    const modifyQuery =
      organizationId !== undefined && organizationId !== null
        ? (query: ModelQueryBuilderContract<typeof Role>) =>
            query.where('organization_id', organizationId)
        : undefined

    if (options?.page) {
      return this.rolesRepository.paginate({
        page: options.page,
        perPage: options.perPage || 10,
        modifyQuery,
      })
    }
    const roles = await this.rolesRepository.list({ modifyQuery })
    return {
      data: roles,
      meta: {
        total: roles.length,
        perPage: roles.length,
        currentPage: 1,
        lastPage: 1,
        firstPage: 1,
        firstPageUrl: '/?page=1',
        lastPageUrl: '/?page=1',
        nextPageUrl: null,
        previousPageUrl: null,
      },
    }
  }
}
