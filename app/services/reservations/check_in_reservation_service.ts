import { inject } from '@adonisjs/core'
import { DateTime } from 'luxon'
import Reservation from '#models/reservation'
import EnsureGuestNotRestrictedService from '#services/reservations/ensure_guest_not_restricted_service'

@inject()
export default class CheckInReservationService {
  constructor(private ensureGuestNotRestricted: EnsureGuestNotRestrictedService) {}

  async run(reservationId: number): Promise<Reservation> {
    const reservation = await Reservation.findOrFail(reservationId)
    await reservation.load('guest')

    // The restriction list also blocks check-in, not only creation (KAN-6).
    this.ensureGuestNotRestricted.run(reservation.guest)

    reservation.status = 'checked_in'
    reservation.actual_check_in = DateTime.now()
    await reservation.save()

    return reservation
  }
}
