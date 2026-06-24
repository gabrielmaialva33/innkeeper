import Guest from '#models/guest'
import GuestRestrictedException from '#exceptions/guest_restricted_exception'

/**
 * Domain guard that enforces the guest restriction list (blacklist).
 *
 * Reusable across every flow that must not accept a restricted guest —
 * today reservation creation and check-in (KAN-6). Throws a
 * GuestRestrictedException carrying the recorded reason; otherwise no-ops.
 */
export default class EnsureGuestNotRestrictedService {
  run(guest: Guest): void {
    if (guest.isRestricted) {
      throw new GuestRestrictedException(guest.blacklist_reason)
    }
  }
}
