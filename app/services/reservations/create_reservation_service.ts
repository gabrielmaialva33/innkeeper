import { inject } from '@adonisjs/core'
import Guest from '#models/guest'
import Reservation from '#models/reservation'
import IReservation from '#interfaces/reservation_interface'
import EnsureGuestNotRestrictedService from '#services/reservations/ensure_guest_not_restricted_service'

@inject()
export default class CreateReservationService {
  constructor(private ensureGuestNotRestricted: EnsureGuestNotRestrictedService) {}

  async run(payload: IReservation.CreatePayload): Promise<Reservation> {
    const guest = await Guest.findOrFail(payload.guest_id)

    // A guest on the restriction list (blacklist) must never get a reservation (KAN-6).
    this.ensureGuestNotRestricted.run(guest)

    return Reservation.create(payload)
  }
}
