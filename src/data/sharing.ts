const STORAGE_PREFIX = 'photography-share-token:'

function storageKey(collectionId: string) {
  return `${STORAGE_PREFIX}${collectionId}`
}

export function getShareToken(collectionId: string): string {
  const key = storageKey(collectionId)

  const existingToken = localStorage.getItem(key)

  if (existingToken) {
    return existingToken
  }

  const token = crypto.randomUUID()

  localStorage.setItem(key, token)

  return token
}

export function isValidShareToken(
  collectionId: string,
  token: string | null
): boolean {
  if (!token) return false

  const savedToken = localStorage.getItem(
    storageKey(collectionId)
  )

  return savedToken !== null && savedToken === token
}

export function createShareLink(collectionId: string): string {
  const token = getShareToken(collectionId)

  const url = new URL(window.location.href)

  url.hash = `/collections/${collectionId}/preview?share=${encodeURIComponent(token)}`

  return url.toString()
}

export function withShareToken(
  path: string,
  token: string | null
): string {
  if (!token) return path

  return `${path}?share=${encodeURIComponent(token)}`
}