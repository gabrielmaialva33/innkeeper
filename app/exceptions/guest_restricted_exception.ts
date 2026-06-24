import BaseException from '#exceptions/base_exception'

/**
 * Raised when an operation (reservation creation, check-in, ...) is attempted
 * for a guest that is on the restriction list (blacklist). The recorded
 * restriction reason is surfaced so staff understand why the guest is blocked.
 */
export default class GuestRestrictedException extends BaseException {
  static status = 403
  static code = 'E_GUEST_RESTRICTED'

  constructor(reason?: string | null) {
    const detail = reason && reason.trim().length > 0 ? reason.trim() : 'No reason provided'

    super(`Guest is blacklisted and cannot make reservations. Reason: ${detail}`, {
      status: GuestRestrictedException.status,
      code: GuestRestrictedException.code,
    })
  }
}
