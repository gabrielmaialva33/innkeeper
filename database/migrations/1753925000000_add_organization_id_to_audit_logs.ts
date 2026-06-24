import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'audit_logs'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Tenant the audited action belonged to, captured at event time
      table.integer('organization_id').unsigned().nullable()

      // Index for compliance queries filtering by organization over time
      table.index(['organization_id', 'created_at'], 'idx_audit_logs_org_date')

      // Keep the audit record even if the organization is removed
      table.foreign('organization_id').references('id').inTable('organizations').onDelete('SET NULL')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('organization_id')
      table.dropIndex(['organization_id', 'created_at'], 'idx_audit_logs_org_date')
      table.dropColumn('organization_id')
    })
  }
}
