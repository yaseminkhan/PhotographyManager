import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { X } from 'lucide-react'
import type { LibraryImage } from '../data/library'

// Large single-image display shared by the image edit and preview pages.
// Blank prototype images are drawn as a grey shape at their aspect ratio inside the 4:3 viewer.
// Clicking a real image opens it full screen; clicking again zooms in where you clicked.
export default function ViewerImage({ image, title }: { image: LibraryImage; title: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="viewer-image bare">
      {image.src ? (
        <button type="button" className="viewer-zoom-button" aria-label={`Open ${title} full screen`} onClick={() => setOpen(true)}>
          <img src={image.src} alt={title} />
        </button>
      ) : (
        <div
          className="viewer-placeholder"
          style={{ aspectRatio: image.aspectRatio, [image.aspectRatio >= 4 / 3 ? 'width' : 'height']: '100%' }}
        >
          {title}
        </div>
      )}
      {open && image.src && <Lightbox src={image.src} title={title} onClose={() => setOpen(false)} />}
    </div>
  )
}

const DRAG_THRESHOLD = 4 // px of movement before a press counts as panning, not a click

function Lightbox({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  // Zoomed width in px plus the point (0-1 of the image) to keep under the cursor
  const [zoom, setZoom] = useState<{ width: number; fx: number; fy: number } | null>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null)
  const [panning, setPanning] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal() // StrictMode runs this twice; opening twice can throw
  }, [])

  // After zooming in, scroll so the clicked point sits in the middle of the screen
  useLayoutEffect(() => {
    const stage = stageRef.current
    const img = stage?.querySelector('img')
    if (!stage || !img || !zoom) return
    stage.scrollLeft = img.offsetLeft + zoom.fx * img.offsetWidth - stage.clientWidth / 2
    stage.scrollTop = img.offsetTop + zoom.fy * img.offsetHeight - stage.clientHeight / 2
  }, [zoom])

  function onImageClick(e: MouseEvent<HTMLImageElement>) {
    if (drag.current?.moved) return // end of a pan, not a click
    if (zoom) return setZoom(null)
    const img = e.currentTarget
    const rect = img.getBoundingClientRect()
    setZoom({
      // Full resolution, or at least double the fitted size for smaller images
      width: Math.max(img.naturalWidth, rect.width * 2),
      fx: (e.clientX - rect.left) / rect.width,
      fy: (e.clientY - rect.top) / rect.height,
    })
  }

  // Drag to pan while zoomed in
  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const stage = stageRef.current
    if (!zoom || !stage || e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false }
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const stage = stageRef.current
    const d = drag.current
    if (!stage || !d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    if (!d.moved) {
      stage.setPointerCapture(e.pointerId)
      setPanning(true)
    }
    d.moved = true
    stage.scrollLeft = d.left - dx
    stage.scrollTop = d.top - dy
  }

  function onPointerUp() {
    // Cleared after the click event so a pan doesn't also toggle the zoom
    setTimeout(() => (drag.current = null))
    setPanning(false)
  }

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={title}
      onClose={onClose}
      // Keep the page's arrow-key image navigation from firing behind the lightbox
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div
        ref={stageRef}
        className={`lightbox-stage${zoom ? ' zoomed' : ''}${panning ? ' panning' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={(e) => e.target === e.currentTarget && !zoom && dialogRef.current?.close()}
      >
        <img
          src={src}
          alt={title}
          draggable={false}
          style={zoom ? { width: zoom.width, maxWidth: 'none', maxHeight: 'none' } : undefined}
          onClick={onImageClick}
        />
      </div>
      <p className="lightbox-hint" aria-hidden="true">
        {zoom ? 'Drag to look around · click to zoom out' : 'Click to zoom in'}
      </p>
      <button
        type="button"
        className="btn btn-secondary lightbox-close"
        aria-label="Close full screen"
        onClick={() => dialogRef.current?.close()}
      >
        <X size={16} aria-hidden="true" />
        <span>Close</span>
      </button>
    </dialog>
  )
}
