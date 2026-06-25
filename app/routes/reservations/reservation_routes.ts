import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import { apiThrottle } from '#start/limiter'
import IPermission from '#interfaces/permission_interface'

const ReservationsController = () => import('#controllers/reservation/reservations_controller')

router
  .group(() => {
    router
      .post('/', [ReservationsController, 'create'])
      .use(
        middleware.permission({
          permissions: `${IPermission.Resources.RESERVATIONS}.${IPermission.Actions.CREATE}`,
        })
      )
      .as('reservation.create')
  })
  .use([middleware.auth(), apiThrottle])
  .prefix('/api/v1/reservations')
