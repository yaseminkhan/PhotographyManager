import { useState } from 'react'
import { Check, Copy, Mail } from 'lucide-react'
import Dialog from './Dialog'
import { formatPrice } from '../data/currency'
import type { LibraryImage } from '../data/library'
import { PHOTOGRAPHER } from '../data/photographer'
import './InquireDialog.css'

type InquireDialogProps = {
  open: boolean
  image: LibraryImage
  onClose: () => void
}

// Customers buy by contacting the photographer, so this gives them the email and a prefilled message
export default function InquireDialog({ open, image, onClose }: InquireDialogProps) {
  const [copied, setCopied] = useState(false)

  const subject = `Inquiry about "${image.title}"`
  const body = `Hi ${PHOTOGRAPHER.name},\n\nI'm interested in purchasing "${image.title}"${
    image.price !== null ? ` (listed at ${formatPrice(image.price)})` : ''
  }. Could you tell me more?\n\nThanks,`
  const mailto = `mailto:${PHOTOGRAPHER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PHOTOGRAPHER.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  function close() {
    setCopied(false)
    onClose()
  }

  return (
    <Dialog
      open={open}
      title="Inquire about this photo"
      onClose={close}
      actions={
        <>
          <button type="button" className="btn btn-secondary" onClick={close}>
            Close
          </button>
          <a href={mailto} className="btn inquire-email-button">
            <Mail size={15} aria-hidden="true" />
            Email photographer
          </a>
        </>
      }
    >
      <figure className="dialog-photo">
        {image.thumbSrc || image.src ? (
          <img src={image.thumbSrc || image.src || ''} alt="" />
        ) : (
          <span className="dialog-photo-placeholder" aria-hidden="true" />
        )}
        <figcaption>
          {image.title}
          {image.price !== null && ` · ${formatPrice(image.price)}`}
        </figcaption>
      </figure>

      <p>
        To purchase this photo or ask about prints and licensing, contact {PHOTOGRAPHER.name} directly.
        Mention the photo's name in your message.
      </p>

      <div className="inquire-contact">
        <span className="small">Photographer's email</span>
        <div className="inquire-email-row">
          <a href={mailto} className="inquire-email">
            {PHOTOGRAPHER.email}
          </a>
          <button
            type="button"
            className="inquire-copy"
            onClick={copyEmail}
            aria-label={copied ? 'Email copied' : 'Copy email address'}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? 'Email address copied' : ''}
        </span>
      </div>
    </Dialog>
  )
}
