import type { SessionInfo } from '@/types/hermes'

import { ownerLookupSessionRows, sessionMatchesStoredId } from './session'

/**
 * The loaded row a chat id belongs to, preferring the row its owner names.
 *
 * Session ids are only unique inside a profile, and a copied or imported install can list the same
 * id from two connections (#92454). An id-only lookup hands a write whichever copy the merged list
 * happens to hold first, so the clicked row's exact `(connection, profile)` decides; a row with no
 * tag is the primary pool, matching `sessionOwnerRouteFromRow`'s view of it. A named owner that no
 * loaded row carries resolves to nothing: falling back to another owner's same-id copy would send
 * the write — an unpin, say — to that other chat (#148392). Only an unconstrained lookup takes the
 * first match, for a stale route or an unlisted stub.
 */
export function sessionRowForOwner(
  sessionId: string,
  owner?: null | { connectionId?: null | string; profile?: null | string }
): SessionInfo | undefined {
  const rows = ownerLookupSessionRows().filter(row => sessionMatchesStoredId(row, sessionId))
  const connectionId = owner?.connectionId?.trim()
  const profile = owner?.profile?.trim()

  if (connectionId || profile) {
    return rows.find(row => {
      const rowConnection = row.connection_id?.trim() || 'local'
      const rowProfile = row.profile?.trim() || 'default'

      return (!connectionId || rowConnection === connectionId) && (!profile || rowProfile === profile)
    })
  }

  return rows[0]
}
