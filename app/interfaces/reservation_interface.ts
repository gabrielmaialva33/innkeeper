import { DateTime } from 'luxon'
import Reservation from '#models/reservation'

namespace IReservation {
  export interface CreatePayload {
    organization_id: number
    hotel_id: number
    room_id?: number | null
    room_type_id: number
    guest_id: number
    created_by_user_id: number
    group_reservation_id?: number | null
    confirmation_code: string
    check_in_date: DateTime
    check_out_date: DateTime
    adults?: number
    children?: number
    infants?: number
    room_rate: number
    total_amount: number
    paid_amount?: number
    discount_amount?: number
    tax_amount?: number
    currency: string
    status?: Reservation['status']
    channel?: Reservation['channel']
    channel_reference?: string | null
    payment_status?: Reservation['payment_status']
    payment_method?: Reservation['payment_method']
    special_requests?: string | null
    arrival_time?: string | null
    purpose_of_visit?: Reservation['purpose_of_visit']
    is_vip?: boolean
    requires_pickup?: boolean
  }
}

export default IReservation
