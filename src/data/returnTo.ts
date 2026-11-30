// Image pages opened from the purchasing pages carry ?from=..., so "Back" returns there
// instead of to the image's collection. A query param (not router state) survives reloads,
// prev/next navigation and the unsaved-changes prompt, which re-navigates by href.

const RETURN_PAGES = {
  purchasing: { path: '/purchasing', label: 'BACK TO IMAGES FOR PURCHASE' },
  'purchasing-preview': { path: '/purchasing/preview', label: 'BACK TO IMAGES FOR PURCHASE' },
} as const

export type ReturnKey = keyof typeof RETURN_PAGES

export function getReturnKey(searchParams: URLSearchParams): ReturnKey | null {
  const from = searchParams.get('from')
  return from === 'purchasing' || from === 'purchasing-preview' ? from : null
}

export function getReturnPage(key: ReturnKey) {
  return RETURN_PAGES[key]
}

// Switching between an image's edit page and its preview keeps the matching purchasing page
export function toPreviewReturn(key: ReturnKey | null): ReturnKey | null {
  return key ? 'purchasing-preview' : null
}

export function toEditReturn(key: ReturnKey | null): ReturnKey | null {
  return key ? 'purchasing' : null
}

export function withParams(path: string, params: Record<string, string | null | undefined>) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value)
  })
  const search = query.toString()
  return search ? `${path}?${search}` : path
}
