// Remembers which page a photo was opened from, so its back link and breadcrumbs lead
// back there. It's kept in the address (?from=purchasing) so it survives a reload.

export type PhotoOrigin = 'purchasing' | null

export function getPhotoOrigin(searchParams: URLSearchParams): PhotoOrigin {
  return searchParams.get('from') === 'purchasing' ? 'purchasing' : null
}

// Adds the origin and share token (when there are any) to a photo page's address
export function photoLink(
  path: string,
  { from = null, share = null }: { from?: PhotoOrigin; share?: string | null } = {}
): string {
  const params = new URLSearchParams()

  if (share) params.set('share', share)
  if (from) params.set('from', from)

  const query = params.toString()

  return query ? `${path}?${query}` : path
}
