import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservations'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Tax rate applied to the reservation subtotal, persisted so the exact
      // percentage used on each reservation can be audited later.
      table.decimal('tax_rate', 5, 4).notNullable().defaultTo(0.1)
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('tax_rate')
    })
  }
}
