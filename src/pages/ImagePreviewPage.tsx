import { useEffect } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router'
import Layout from '../components/Layout'
import { useAuth } from '../data/auth'
import ViewerImage from '../components/ViewerImage'
import { formatPrice } from '../data/currency'
import { useLibrary } from '../data/library'
import { withShareToken } from '../data/sharing'
import './ImagePages.css'

const imagePath = (
  collectionId: string,
  imageId: string,
  shareToken: string | null
) =>
  withShareToken(
    `/collections/${collectionId}/preview/images/${imageId}`,
    shareToken
  )

function formatFileSize(bytes?: number) {
  if (bytes === undefined) return 'Unavailable'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function ImagePreviewPage() {
  const { collectionId = '', imageId = '' } = useParams()
  const navigate = useNavigate()
  const { getCollection } = useLibrary()
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()

  // Preserve shared access when navigating between images.
  const shareToken = searchParams.get('share')

  const collection = getCollection(collectionId)
  const images = collection?.images ?? []
  const index = images.findIndex((img) => img.id === imageId)

  const image = index >= 0 ? images[index] : undefined
  const prev = index > 0 ? images[index - 1] : undefined
  const next =
    index >= 0 && index < images.length - 1
      ? images[index + 1]
      : undefined

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft' && prev) {
        navigate(
          imagePath(collectionId, prev.id, shareToken)
        )
      }

      if (e.key === 'ArrowRight' && next) {
        navigate(
          imagePath(collectionId, next.id, shareToken)
        )
      }
    }

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next, collectionId, navigate, shareToken])

  if (!collection || !image) {
    return (
      <Layout>
        <div className="page">
          <p>Image not found.</p>
          <Link to="/collections">Back to collections</Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="page image-preview-page">

        {/* Top navigation */}
        <div className="image-preview-top-nav">

          <Link
            to={withShareToken(
              `/collections/${collection.id}/preview`,
              shareToken
            )}
            className="image-page-back"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>BACK TO COLLECTION</span>
          </Link>

          {isAuthenticated && (
            <Link
              to={`/collections/${collection.id}/images/${image.id}`}
              className="btn btn-secondary image-preview-exit"
            >
              Exit preview
            </Link>
          )}

        </div>

        {/* Collection title and image position */}
        <header className="image-preview-header">

          <h1 className="page-title">
            {collection.name}
          </h1>

          <div
            className="image-position-counter"
            role="status"
            aria-label={`Photo ${index + 1} of ${images.length}`}
          >
            {String(index + 1).padStart(2, '0')}
            {' / '}
            {String(images.length).padStart(2, '0')}
          </div>

        </header>

        {/* Image viewer */}
        <div className="viewer viewer-centered">

          <button
            type="button"
            className="arrow"
            aria-label="Previous image"
            disabled={!prev}
            onClick={() =>
              prev &&
              navigate(
                imagePath(collectionId, prev.id, shareToken)
              )
            }
          >
            ◀
          </button>

          <ViewerImage
            image={image}
            title={image.title}
          />

          <button
            type="button"
            className="arrow"
            aria-label="Next image"
            disabled={!next}
            onClick={() =>
              next &&
              navigate(
                imagePath(collectionId, next.id, shareToken)
              )
            }
          >
            ▶
          </button>

        </div>

        {/* Image information */}
        <div className="viewer-info image-preview-info">

          <div className="image-preview-description">
            <h2 className="image-title">
              {image.title}
            </h2>

            {image.description && (
              <p className="muted">
                {image.description}
              </p>
            )}
          </div>

          <div className="image-preview-right-info">

            <div className="image-metadata">
              {image.format && (
                <span>{image.format}</span>
              )}

              {image.width && image.height && (
                <span>
                  {image.width} × {image.height} px
                </span>
              )}

              {image.fileSize !== undefined && (
                <span>
                  {formatFileSize(image.fileSize)}
                </span>
              )}
            </div>

            {image.forSale && image.price !== null && (
              <span className="price">
                {formatPrice(image.price)}
              </span>
            )}

          </div>

        </div>

      </div>
    </Layout>
  )
}