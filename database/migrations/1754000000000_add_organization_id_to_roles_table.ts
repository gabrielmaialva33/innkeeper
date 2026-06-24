import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'roles'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('organization_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('organizations')
        .onDelete('CASCADE')

      // Roles are now scoped per organization: each tenant owns its own set of
      // profiles. A slug is unique within an organization, not globally, so
      // editing a role's permissions in one organization no longer leaks into
      // the others.
      table.dropUnique(['slug'])
      table.unique(['organization_id', 'slug'])
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropUnique(['organization_id', 'slug'])
      table.dropForeign(['organization_id'])
      table.dropColumn('organization_id')
      table.unique(['slug'])
    })
  }
}
