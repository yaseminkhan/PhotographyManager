import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import EditableText from '../components/EditableText'
import Layout from '../components/Layout'
import Switch from '../components/Switch'
import ViewerImage from '../components/ViewerImage'
import { useLibrary, type Collection, type LibraryImage } from '../data/library'
import { CURRENCY } from '../data/currency'
import { useUnsavedChanges } from '../hooks/useUnsavedChanges'
import { getReturnKey, getReturnPage, toPreviewReturn, withParams, type ReturnKey } from '../data/returnTo'
import './ImagePages.css'

type Draft = {
  title: string
  description: string
  forSale: boolean
  price: string
}

const toDraft = (image: LibraryImage): Draft => ({
  title: image.title,
  description: image.description,
  forSale: image.forSale,
  price: image.price === null ? '' : image.price.toFixed(2),
})

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/

const imagePath = (collectionId: string, imageId: string, from: ReturnKey | null) =>
  withParams(`/collections/${collectionId}/images/${imageId}`, { from })

function formatFileSize(bytes?: number) {
  if (bytes === undefined) return 'Unavailable'
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function ImageEditor({
  collection,
  image,
}: {
  collection: Collection
  image: LibraryImage
}) {
  const { updateImage } = useLibrary()
  const [searchParams] = useSearchParams()

  // Opened from the purchasing page: "Back" returns there instead of to the collection
  const from = getReturnKey(searchParams)
  const backPath = from ? getReturnPage(from).path : `/collections/${collection.id}`
  const backLabel = from ? getReturnPage(from).label : 'BACK TO COLLECTION'
  const previewPath = withParams(
    `/collections/${collection.id}/preview/images/${image.id}`,
    { from: toPreviewReturn(from) }
  )

  const [draft, setDraft] = useState<Draft>(() => toDraft(image))

  const saved = toDraft(image)

  const dirty =
    draft.title !== saved.title ||
    draft.description !== saved.description ||
    draft.forSale !== saved.forSale ||
    draft.price !== saved.price

  const priceText = draft.price.trim()

  const priceMissing = draft.forSale && priceText === ''

  const priceInvalid =
    draft.forSale &&
    priceText !== '' &&
    !PRICE_PATTERN.test(priceText)

  const canSave = !priceMissing && !priceInvalid

  function save() {
    const price = PRICE_PATTERN.test(priceText)
      ? Number(priceText)
      : null

    updateImage(collection.id, image.id, {
      title: draft.title,
      description: draft.description,
      forSale: draft.forSale,
      price,
    })

    setDraft((d) => ({
      ...d,
      price: price === null ? '' : price.toFixed(2),
    }))
  }

  const {
    saveChanges,
    status,
    requestNavigate,
    dialog,
  } = useUnsavedChanges(dirty, save, 'photo', canSave)

  const images = collection.images
  const index = images.findIndex((img) => img.id === image.id)

  const prev = images[index - 1]
  const next = images[index + 1]

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.target as Element).closest('input, textarea')) return

      if (e.key === 'ArrowLeft' && prev) {
        requestNavigate(imagePath(collection.id, prev.id, from))
      }

      if (e.key === 'ArrowRight' && next) {
        requestNavigate(imagePath(collection.id, next.id, from))
      }
    }

    window.addEventListener('keydown', onKey)

    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="page image-preview-page image-edit-page">

      {/* ========================================
          TOP NAVIGATION
      ======================================== */}

      <div className="image-preview-top-nav">

        <Link
          to={backPath}
          className="image-page-back"
          onClick={(event) => {
            if (dirty) {
              event.preventDefault()
              requestNavigate(backPath)
            }
          }}
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <div className="action-row image-edit-actions">

          <span className="save-status" role="status">
            {status}
          </span>

          <button
            type="button"
            className="btn"
            disabled={!dirty || !canSave}
            onClick={saveChanges}
          >
            Save changes
          </button>

          <Link
            to={previewPath}
            className="btn btn-secondary"
            onClick={(event) => {
              if (dirty) {
                event.preventDefault()
                requestNavigate(previewPath)
              }
            }}
          >
            Preview
          </Link>

        </div>

      </div>

      {/* ========================================
          COLLECTION TITLE
      ======================================== */}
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

      {/* ========================================
          IMAGE VIEWER
      ======================================== */}

      <div className="viewer viewer-centered">

        <button
          type="button"
          className="arrow"
          aria-label="Previous image"
          disabled={!prev}
          onClick={() =>
            prev &&
            requestNavigate(imagePath(collection.id, prev.id, from))
          }
        >
          ◀
        </button>

        <ViewerImage
          image={image}
          title={draft.title}
        />

        <button
          type="button"
          className="arrow"
          aria-label="Next image"
          disabled={!next}
          onClick={() =>
            next &&
            requestNavigate(imagePath(collection.id, next.id, from))
          }
        >
          ▶
        </button>

      </div>

      {/* ========================================
          CURRENT IMAGE POSITION
      ======================================== */}

      <div
        className="image-position-counter"
        role="status"
        aria-label={`Photo ${index + 1} of ${images.length}`}
      >
        {String(index + 1).padStart(2, '0')}
        {' / '}
        {String(images.length).padStart(2, '0')}
      </div>

      {/* ========================================
          IMAGE INFORMATION
      ======================================== */}

      <div className="viewer-info image-preview-info image-edit-info">

        {/* Left: image details */}
        <div className="image-preview-description image-edit-description">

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

          <EditableText
            as="h2"
            className="subtitle-text"
            label="image title"
            value={draft.title}
            onChange={(title) =>
              setDraft((d) => ({ ...d, title }))
            }
            fallback={image.title}
          />

          <EditableText
            className="multiline"
            textClassName="muted"
            label="description"
            multiline
            placeholder="Add a description"
            value={draft.description}
            onChange={(description) =>
              setDraft((d) => ({ ...d, description }))
            }
          />

        </div>

        {/* Right: sale controls */}
        <div className="sale-controls image-edit-sale-controls">

          <Switch
            checked={draft.forSale}
            onChange={(forSale) =>
              setDraft((d) => ({ ...d, forSale }))
            }
          >
            For sale
          </Switch>

          <div
            className={`price-input${
              priceInvalid ? ' invalid' : ''
            }`}
          >
            <span aria-hidden="true">$</span>

            <input
              inputMode="decimal"
              placeholder="Price"
              aria-label="Price in Canadian dollars"
              aria-invalid={priceInvalid}
              aria-describedby="price-help"
              disabled={!draft.forSale}
              value={draft.price}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  price: e.target.value,
                }))
              }
            />

            <span className="price-currency" aria-hidden="true">{CURRENCY}</span>
          </div>

          <p
            id="price-help"
            className={
              priceInvalid ? 'field-error' : 'field-hint'
            }
          >
            {priceInvalid
              ? 'Enter a price in Canadian dollars, like 25 or 25.50.'
              : priceMissing
                ? 'Add a price to list this photo for sale.'
                : ''}
          </p>

        </div>

      </div>

      {dialog}

    </div>
  )
}

export default function ImageEditPage() {
  const { collectionId = '', imageId = '' } = useParams()

  const { getCollection } = useLibrary()

  const collection = getCollection(collectionId)

  const image = collection?.images.find(
    (img) => img.id === imageId
  )

  return (
    <Layout>
      {collection && image ? (
        <ImageEditor
          key={image.id}
          collection={collection}
          image={image}
        />
      ) : (
        <div className="page">
          <p>Image not found.</p>

          <Link
            to={
              collection
                ? `/collections/${collection.id}`
                : '/collections'
            }
          >
            Back to collection
          </Link>
        </div>
      )}
    </Layout>
  )
}