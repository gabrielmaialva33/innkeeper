import { errors } from '@vinejs/vine'
import { DateTime } from 'luxon'

import Reservation from '#models/reservation'
import RoomType from '#models/room_type'

interface CreateReservationPayload {
  room_type_id: number
  guest_id: number
  room_id?: number
  check_in_date: Date
  check_out_date: Date
  adults: number
  children?: number
  infants?: number
  channel: 'direct' | 'website' | 'phone' | 'walkin' | 'ota' | 'corporate'
  currency?: string
  special_requests?: string
}

interface CreateReservationContext {
  createdByUserId: number
}

export default class CreateReservationService {
  async run(payload: CreateReservationPayload, context: CreateReservationContext) {
    const roomType = await RoomType.find(payload.room_type_id)
    if (!roomType) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'room_type_id',
          message: 'The selected room type does not exist',
          rule: 'exists',
        },
      ])
    }

    const children = payload.children ?? 0
    const infants = payload.infants ?? 0
    const occupants = payload.adults + children

    if (occupants > roomType.max_occupancy) {
      throw new errors.E_VALIDATION_ERROR([
        {
          field: 'adults',
          message: `Occupancy (${occupants}) exceeds the room type maximum of ${roomType.max_occupancy}`,
          rule: 'maxOccupancy',
        },
      ])
    }

    const checkInDate = DateTime.fromJSDate(payload.check_in_date)
    const checkOutDate = DateTime.fromJSDate(payload.check_out_date)
    const nights = Math.max(1, Math.ceil(checkOutDate.diff(checkInDate, 'days').days))

    const roomRate = roomType.base_price
    const totalAmount = roomRate * nights
    const confirmationCode = await this.generateUniqueConfirmationCode()

    return Reservation.create({
      organization_id: roomType.organization_id,
      hotel_id: roomType.hotel_id,
      room_id: payload.room_id ?? null,
      room_type_id: roomType.id,
      guest_id: payload.guest_id,
      created_by_user_id: context.createdByUserId,
      confirmation_code: confirmationCode,
      channel: payload.channel,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      adults: payload.adults,
      children,
      infants,
      room_rate: roomRate,
      total_amount: totalAmount,
      currency: payload.currency ?? 'USD',
      special_requests: payload.special_requests ?? null,
    })
  }

  /**
   * Generate a human-readable confirmation code that is guaranteed to be
   * unique against existing reservations.
   */
  private async generateUniqueConfirmationCode(): Promise<string> {
    const alphabet = 'ABCDEFGHIJKLMNPQRSTUVWXYZ0123456789'

    for (let attempt = 0; attempt < 10; attempt++) {
      let code = ''
      for (let i = 0; i < 8; i++) {
        code += alphabet.charAt(Math.floor(Math.random() * alphabet.length))
      }

      const existing = await Reservation.findBy('confirmation_code', code)
      if (!existing) {
        return code
      }
    }

    throw new Error('Unable to generate a unique confirmation code')
  }
}
