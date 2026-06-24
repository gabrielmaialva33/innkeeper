import { inject } from '@adonisjs/core'
import { TransactionClientContract } from '@adonisjs/lucid/types/database'

import CreateDefaultPermissionsService from '#services/permissions/create_default_permissions_service'
import SyncRolePermissionsService from '#services/permissions/sync_role_permissions_service'
import Role from '#models/role'
import Permission from '#models/permission'

import IRole from '#interfaces/role_interface'
import IPermission from '#interfaces/permission_interface'

@inject()
export default class AssignDefaultPermissionsService {
  constructor(
    private createDefaultPermissionsService: CreateDefaultPermissionsService,
    private syncRolePermissionsService: SyncRolePermissionsService
  ) {}

  async run(trx?: TransactionClientContract, organizationId?: number): Promise<void> {
    // First, create all default permissions (a global, shared catalog)
    await this.createDefaultPermissionsService.run(trx)

    // Then assign permissions to the roles of the given organization (or to the
    // global template roles when no organization is provided). Because roles
    // are scoped per organization, syncing permissions for one tenant's roles
    // never affects another tenant's roles.
    await this.assignPermissionsToRoles(trx, organizationId)
  }

  /**
   * Resolve a role by slug, scoped to the given organization (or to the global
   * template roles when no organization is provided).
   */
  private async findRole(
    slug: IRole.Slugs,
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<Role | null> {
    const query = Role.query(trx ? { client: trx } : undefined).where('slug', slug)

    if (organizationId !== undefined) {
      query.where('organization_id', organizationId)
    } else {
      query.whereNull('organization_id')
    }

    return query.first()
  }

  private async assignPermissionsToRoles(
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<void> {
    // ROOT - All permissions
    await this.assignRootPermissions(trx, organizationId)

    // ADMIN - All except permission management
    await this.assignAdminPermissions(trx, organizationId)

    // USER - Basic permissions
    await this.assignUserPermissions(trx, organizationId)

    // GUEST - Read only
    await this.assignGuestPermissions(trx, organizationId)
  }

  private async assignRootPermissions(
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<void> {
    const rootRole = await this.findRole(IRole.Slugs.ROOT, trx, organizationId)
    if (rootRole) {
      const allPermissions = await Permission.query({ client: trx }).select('id')
      await this.syncRolePermissionsService.handle(
        rootRole.id,
        allPermissions.map((p) => p.id),
        trx
      )
    }
  }

  private async assignAdminPermissions(
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<void> {
    const adminRole = await this.findRole(IRole.Slugs.ADMIN, trx, organizationId)
    if (adminRole) {
      const adminPermissions = await Permission.query({ client: trx })
        .whereNot('resource', IPermission.Resources.PERMISSIONS)
        .orWhere((query) => {
          query
            .where('resource', IPermission.Resources.PERMISSIONS)
            .whereIn('action', [IPermission.Actions.READ, IPermission.Actions.LIST])
        })
        .select('id')

      await this.syncRolePermissionsService.handle(
        adminRole.id,
        adminPermissions.map((p) => p.id),
        trx
      )
    }
  }

  private async assignUserPermissions(
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<void> {
    const userRole = await this.findRole(IRole.Slugs.USER, trx, organizationId)
    if (userRole) {
      const userPermissions = await Permission.query({ client: trx })
        .where((query) => {
          query
            .where('resource', IPermission.Resources.USERS)
            .whereIn('action', [IPermission.Actions.READ, IPermission.Actions.UPDATE])
        })
        .orWhere((query) => {
          query
            .where('resource', IPermission.Resources.FILES)
            .whereIn('action', [
              IPermission.Actions.CREATE,
              IPermission.Actions.READ,
              IPermission.Actions.LIST,
            ])
        })
        .select('id')

      await this.syncRolePermissionsService.handle(
        userRole.id,
        userPermissions.map((p) => p.id),
        trx
      )
    }
  }

  private async assignGuestPermissions(
    trx?: TransactionClientContract,
    organizationId?: number
  ): Promise<void> {
    const guestRole = await this.findRole(IRole.Slugs.GUEST, trx, organizationId)
    if (guestRole) {
      const guestPermissions = await Permission.query({ client: trx })
        .whereIn('action', [IPermission.Actions.READ, IPermission.Actions.LIST])
        .whereNotIn('resource', [IPermission.Resources.PERMISSIONS, IPermission.Resources.AUDIT])
        .select('id')

      await this.syncRolePermissionsService.handle(
        guestRole.id,
        guestPermissions.map((p) => p.id),
        trx
      )
    }
  }
}
