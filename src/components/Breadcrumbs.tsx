import { Link, useLocation } from 'react-router'
import { ChevronRight } from 'lucide-react'
import { useLibrary } from '../data/library'
import { useAuth } from '../data/auth'
import { withShareToken } from '../data/sharing'
import { getReturnKey } from '../data/returnTo'
import './Breadcrumbs.css'

type Breadcrumb = {
  label: string
  to?: string
}

export default function Breadcrumbs() {
  const location = useLocation()
  const { getCollection } = useLibrary()
  const { isAuthenticated } = useAuth()

  const segments = location.pathname.split('/').filter(Boolean)

  // Preserve shared access in collection preview breadcrumbs.
  const shareToken = new URLSearchParams(
    location.search
  ).get('share')

  const breadcrumbs: Breadcrumb[] = []

  // No breadcrumbs on the Home or Login pages.
  if (segments.length === 0 || segments[0] === 'login') {
    return null
  }

  // ========================================
  // PHOTO OPENED FROM THE PURCHASE PAGE
  // ========================================

  // The trail follows the path taken (Images for Purchase › photo) rather than the
  // photo's collection.
  const isPhotoPage =
    segments[0] === 'collections' &&
    (segments[2] === 'images' || (segments[2] === 'preview' && segments[3] === 'images'))

  // ========================================
  // COLLECTIONS
  // ========================================

  // An image opened from the purchasing pages sits under Images for Purchase, matching its Back link
  const from = getReturnKey(new URLSearchParams(location.search))

  if (from && isPhotoPage) {
    const collection = getCollection(segments[1])
    const imageId = segments[2] === 'preview' ? segments[4] : segments[3]
    const image = collection?.images.find((img) => img.id === imageId)

    breadcrumbs.push({
      label: 'Prints Available for Purchase',
      to: isAuthenticated ? '/purchasing' : '/purchasing/preview',
    })

    if (from === 'purchasing-preview' && isAuthenticated) {
      breadcrumbs.push({
        label: 'Preview',
        to: '/purchasing/preview',
      })
    }

    breadcrumbs.push({
      label: image?.title || 'Untitled Image',
    })
  }
  else if (segments[0] === 'collections') {
    breadcrumbs.push({
      label: 'Collections',
      to: '/collections',
    })

    const collectionId = segments[1]

    if (collectionId) {
      const collection = getCollection(collectionId)

      const collectionPath = `/collections/${collectionId}`

      const previewPath = withShareToken(
        `${collectionPath}/preview`,
        shareToken
      )

      const isPreview = segments[2] === 'preview'

      breadcrumbs.push({
        label: collection?.name || 'Collection',
        to: isPreview || !isAuthenticated
          ? previewPath
          : collectionPath,
      })

      // Upload images
      if (segments[2] === 'upload') {
        breadcrumbs.push({
          label: 'Upload Images',
        })
      }

      // Individual image edit page
      else if (segments[2] === 'images' && segments[3]) {
        const image = collection?.images.find(
          (img) => img.id === segments[3]
        )

        breadcrumbs.push({
          label: image?.title || 'Untitled Image',
        })
      }

      // Collection and image preview pages
      else if (isPreview) {
        breadcrumbs.push({
          label: 'Preview',
          to: previewPath,
        })

        if (segments[3] === 'images' && segments[4]) {
          const image = collection?.images.find(
            (img) => img.id === segments[4]
          )

          breadcrumbs.push({
            label: image?.title || 'Untitled Image',
          })
        }

        // Allow authenticated users to return to collection editing.
        if (isAuthenticated) {
          breadcrumbs[1].to = collectionPath
        } else {
          // Avoid duplicate links for unauthenticated visitors.
          breadcrumbs.splice(2, 1)
        }
      }
    }
  }

  // ========================================
  // IMAGES FOR PURCHASE
  // ========================================

  else if (segments[0] === 'purchasing') {
    breadcrumbs.push({
      label: 'Prints Available for Purchase',
      to: isAuthenticated
        ? '/purchasing'
        : '/purchasing/preview',
    })

    if (segments[1] === 'history') {
      breadcrumbs.push({
        label: 'Sales History',
      })
    }

    if (segments[1] === 'preview' && isAuthenticated) {
      breadcrumbs.push({
        label: 'Preview',
      })
    }
  }

  // No breadcrumbs for unsupported routes.
  if (breadcrumbs.length <= 1) {
    return null
  }

  return (
    <nav
      className="site-breadcrumbs"
      aria-label="Breadcrumb"
    >
      <ol className="site-breadcrumbs-list">
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1

          return (
            <li
              key={index}
              className="site-breadcrumb-item"
            >
              {index > 0 && (
                <ChevronRight
                  className="site-breadcrumb-separator"
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              )}

              {isLast ? (
                <span
                  className="site-breadcrumb-current"
                  aria-current="page"
                >
                  {breadcrumb.label}
                </span>
              ) : breadcrumb.to ? (
                <Link
                  to={breadcrumb.to}
                  className="site-breadcrumb-link"
                >
                  {breadcrumb.label}
                </Link>
              ) : (
                <span>{breadcrumb.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}