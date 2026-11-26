import type { CSSProperties } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import Layout from '../components/Layout'
import { useAuth } from '../data/auth'
import Thumbnail from '../components/Thumbnail'
import { useLibrary } from '../data/library'
import { withShareToken } from '../data/sharing'
import './CollectionPage.css'

export default function CollectionPreviewPage() {
  const { collectionId = '' } = useParams()
  const { getCollection } = useLibrary()
  const { isAuthenticated } = useAuth()
  const [searchParams] = useSearchParams()

  const shareToken = searchParams.get('share')

  const collection = getCollection(collectionId)

  if (!collection) {
    return (
      <Layout>
        <div className="page">
          <p>Collection not found.</p>
          <Link to="/collections">Back to collections</Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="page collection-preview-page">

        {/* Top navigation */}
        <div className="collection-edit-top-nav">
          <Link
            to="/collections"
            className="collection-edit-back"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>BACK TO ALL COLLECTIONS</span>
          </Link>

          {isAuthenticated && (
            <Link
              to={`/collections/${collection.id}`}
              className="btn btn-secondary"
            >
              Exit preview
            </Link>
          )}
        </div>

        {/* Collection information */}
        <header className="page-header collection-preview-header">
          <div>
            <h1 className="page-title">
              {collection.name}
            </h1>

            {collection.info && (
              <p className="muted">
                {collection.info}
              </p>
            )}

            {collection.isPrivate && isAuthenticated && (
              <p className="notice">
                Private: hidden from the public collections page.
                Visitors can access this collection using its shared link.
              </p>
            )}
          </div>
        </header>

        {/* Collection images */}
        <ul className="image-grid">
          {collection.images.map((image) => (
            <li
              key={image.id}
              style={
                { '--ar': image.aspectRatio } as CSSProperties
              }
            >
              <Thumbnail
                image={image}
                to={withShareToken(
                  `/collections/${collection.id}/preview/images/${image.id}`,
                  shareToken
                )}
                label={image.title}
              />
            </li>
          ))}
        </ul>

      </div>
    </Layout>
  )
}