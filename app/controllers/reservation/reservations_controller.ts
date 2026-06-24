import { inject } from '@adonisjs/core'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'

import CreateReservationService from '#services/reservations/create_reservation_service'
import { createReservationValidator } from '#validations/reservations_validator'

@inject()
export default class ReservationsController {
  async create({ request, response, auth }: HttpContext) {
    const payload = await createReservationValidator.validate(request.all())

    const service = await app.container.make(CreateReservationService)

    const reservation = await service.run(payload, {
      createdByUserId: auth.user!.id,
    })

    return response.created(reservation)
  }
}
