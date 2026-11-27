import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react'

import { ImagePlus, X, Check, LoaderCircle, CircleAlert, Image } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'

import Layout from '../components/Layout'
import { useLibrary, type UploadStatus } from '../data/library'
import './UploadImages.css'

type FileStatus = UploadStatus | 'waiting'

const STATUS_LABELS: Record<FileStatus, string> = {
  waiting: 'WAITING',
  preparing: 'PREPARING…',
  ready: 'READY',
  saving: 'SAVING…',
  done: 'UPLOADED',
  failed: 'FAILED',
}

// How full each photo's own bar is at each step
const STATUS_PROGRESS: Record<FileStatus, number> = {
  waiting: 0,
  preparing: 45,
  ready: 80,
  saving: 90,
  done: 100,
  failed: 100,
}

const SHOW_COMPLETE_MS = 800 // pause on "uploaded" before returning to the collection

const MAX_BYTES = 100 * 1024 * 1024

// Supported formats: JPEG and PNG (checked by type, falling back to extension)
const ACCEPTED_TYPES = ['image/jpeg', 'image/png']
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png)$/i

function isSupportedImage(file: File) {
  return ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.test(file.name)
}

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function UploadImagesPage() {
  const { collectionId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const { getCollection, addImages, deleteCollection } = useLibrary()

  const inputRef = useRef<HTMLInputElement>(null)

  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [processing, setProcessing] = useState(false)
  // Status of each selected file (by index) once uploading starts
  const [statuses, setStatuses] = useState<FileStatus[]>([])

  const collection = getCollection(collectionId)

  // Overall progress: one step per photo prepared, plus a final step for saving them all
  const uploading = statuses.length > 0
  const prepared = statuses.filter((s) => s === 'ready' || s === 'saving' || s === 'done').length
  const allDone = uploading && statuses.every((s) => s === 'done')
  const failed = statuses.includes('failed')
  const percent = uploading
    ? Math.round(((prepared + (allDone ? 1 : 0)) / (files.length + 1)) * 100)
    : 0
  const current = statuses.indexOf('preparing')

  let summary = ''
  if (failed) summary = 'Upload failed'
  else if (allDone) summary = `${files.length} ${files.length === 1 ? 'image' : 'images'} uploaded`
  else if (statuses.includes('saving')) summary = 'Saving to your library…'
  else if (current >= 0) summary = `Preparing image ${current + 1} of ${files.length}`

  // Identify whether this is a newly created collection.
  const isNewCollection = searchParams.get('new') === 'true'

  const cancelTarget = isNewCollection
    ? '/collections'
    : `/collections/${collectionId}`

  // ========================================
  // FILE HANDLING
  // ========================================

  function handleFiles(list: FileList | null) {
    if (!list) return

    const accepted: File[] = []
    const rejected: string[] = []

    for (const file of Array.from(list)) {
      if (!isSupportedImage(file)) {
        rejected.push(`${file.name} is not a JPEG or PNG image.`)
      } else if (file.size > MAX_BYTES) {
        rejected.push(`${file.name} is larger than 100 MB.`)
      } else {
        accepted.push(file)
      }
    }

    setFiles((prev) => [...prev, ...accepted])
    setErrors(rejected)
    setStatuses([])
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(event.target.files)
    event.target.value = ''
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    handleFiles(event.dataTransfer.files)
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setStatuses([]) // clears a failed attempt's statuses so the list can be retried
  }

  // ========================================
  // FINISH UPLOADING
  // ========================================

  async function onFinish() {
    if (files.length === 0 || processing) return

    setProcessing(true)
    setErrors([])
    setStatuses(files.map(() => 'waiting'))

    try {
      await addImages(collectionId, files, (index, status) =>
        setStatuses((prev) => prev.map((s, i) => (i === index ? status : s)))
      )

      // Images have been saved, so keep the collection.
      // Pause briefly so the completed progress is visible.
      setTimeout(() => navigate(`/collections/${collectionId}`), SHOW_COMPLETE_MS)
    } catch {
      setErrors([
        'Unable to upload images. Please try again.',
      ])

      setProcessing(false)
    }
  }

  // ========================================
  // CANCEL UPLOADING
  // ========================================

  function handleCancel() {
    if (processing) return

    // Only delete newly created collections that are still empty.
    // Existing collections must never be deleted here.
    if (
      isNewCollection &&
      collection &&
      collection.images.length === 0
    ) {
      deleteCollection(collectionId)
    }

    navigate(cancelTarget)
  }

  // ========================================
  // COLLECTION NOT FOUND
  // ========================================

  if (!collection) {
    return (
      <Layout>
        <div className="upload-images-page">
          <p>Collection not found.</p>

          <Link to="/collections">
            Back to collections
          </Link>
        </div>
      </Layout>
    )
  }

  // ========================================
  // PAGE
  // ========================================

  return (
    <Layout>
      <section className="upload-images-page">
        <div className="upload-images-container">

          {/* Page heading */}
          <header className="upload-images-header">
            <h1>Upload Images</h1>

            <p>
              Adding photographs to{' '}
              <span>{collection.name}</span>
            </p>
          </header>

          {/* Upload section */}
          <div className="upload-images-content">
            <div
              className={`upload-images-dropzone ${
                dragging ? 'dragging' : ''
              }`}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              <div className="upload-images-dropzone-content">
                <div className="upload-images-icon">
                  <ImagePlus
                    size={42}
                    strokeWidth={1.2}
                    aria-hidden="true"
                  />
                </div>

                <h2>Drag and drop your images here</h2>

                <p>
                  Or browse your device to select photographs
                </p>

                <button
                  type="button"
                  className="upload-images-select"
                  onClick={() => inputRef.current?.click()}
                  disabled={processing}
                >
                  SELECT FILES
                </button>

                <span className="upload-images-limit">
                  JPEG OR PNG ONLY · MAXIMUM 100 MB PER FILE
                </span>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                  multiple
                  hidden
                  onChange={onInputChange}
                />
              </div>
            </div>

            {/* Upload errors */}
            {errors.length > 0 && (
              <div
                className="upload-images-errors"
                role="alert"
              >
                {errors.map((message, index) => (
                  <p key={index}>{message}</p>
                ))}
              </div>
            )}

            {/* Selected files */}
            {files.length > 0 && (
              <div className="upload-images-selected">
                <div className="upload-images-selected-header">
                  <h2>Selected Images</h2>

                  <span>
                    {files.length}{' '}
                    {files.length === 1 ? 'IMAGE' : 'IMAGES'}
                  </span>
                </div>

                {/* Overall upload progress */}
                {uploading && (
                  <div className={`upload-progress${failed ? ' failed' : ''}`}>
                    <div className="upload-progress-text">
                      <span role="status" aria-live="polite">{summary}</span>
                      <span>{percent}%</span>
                    </div>
                    <div
                      className="upload-progress-track"
                      role="progressbar"
                      aria-label="Upload progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                    >
                      <div className="upload-progress-fill" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )}

                <ul className="upload-images-file-list">
                  {files.map((file, index) => {
                    const status = statuses[index]

                    return (
                      <li key={`${file.name}-${index}`} className={status ? `upload-file-${status}` : undefined}>
                        <div className="upload-images-file-info">
                          <div className="upload-images-file-icon">
                            {status === 'preparing' || status === 'saving' ? (
                              <LoaderCircle size={17} strokeWidth={1.5} className="upload-spinner" aria-hidden="true" />
                            ) : status === 'failed' ? (
                              <CircleAlert size={17} strokeWidth={1.5} aria-hidden="true" />
                            ) : status === 'waiting' ? (
                              <Image size={17} strokeWidth={1.5} aria-hidden="true" />
                            ) : (
                              <Check size={17} strokeWidth={1.5} aria-hidden="true" />
                            )}
                          </div>

                          <div className="upload-images-file-details">
                            <span className="upload-images-file-name">
                              {file.name}
                            </span>

                            <span className="upload-images-file-size">
                              {formatSize(file.size)}
                            </span>

                            {/* This photo's own progress */}
                            {status && (
                              <div className="upload-file-track" aria-hidden="true">
                                <div className="upload-file-fill" style={{ width: `${STATUS_PROGRESS[status]}%` }} />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Status while uploading; after a failure the remove button returns so the list can be retried */}
                        {status && processing ? (
                          <span className="upload-file-status">{STATUS_LABELS[status]}</span>
                        ) : (
                          <button
                            type="button"
                            className="upload-images-remove"
                            onClick={() => removeFile(index)}
                            disabled={processing}
                            aria-label={`Remove ${file.name}`}
                          >
                            <X size={18} aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="upload-images-actions">
              <button
                type="button"
                className="upload-images-cancel"
                onClick={handleCancel}
                disabled={processing}
              >
                CANCEL
              </button>

              <button
                type="button"
                className="upload-images-finish"
                disabled={files.length === 0 || processing}
                onClick={onFinish}
              >
                {processing
                  ? `UPLOADING… ${percent}%`
                  : `FINISH${files.length > 0 ? ` (${files.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}