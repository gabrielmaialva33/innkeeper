import vine from '@vinejs/vine'

export const createReservationValidator = vine.compile(
  vine.object({
    room_type_id: vine.number().positive(),
    guest_id: vine.number().positive(),
    room_id: vine.number().positive().optional(),
    check_in_date: vine.date({ formats: ['iso8601', 'YYYY-MM-DD'] }),
    check_out_date: vine
      .date({ formats: ['iso8601', 'YYYY-MM-DD'] })
      .afterField('check_in_date'),
    adults: vine.number().min(1),
    children: vine.number().min(0).optional(),
    infants: vine.number().min(0).optional(),
    channel: vine.enum(['direct', 'website', 'phone', 'walkin', 'ota', 'corporate']),
    currency: vine.string().trim().fixedLength(3).optional(),
    special_requests: vine.string().trim().optional(),
  })
)
