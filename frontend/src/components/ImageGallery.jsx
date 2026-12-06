import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { imgUrl, imgSrcSet } from '../utils/image'

// A row of images. Changing "index" slides the row sideways (CSS transition).
function SlideTrack({ images, index, title, fit, widths, sizes, onImageClick }) {
  return (
    <div className="h-full w-full overflow-hidden">
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((img, i) => (
          <img
            key={img.publicId}
            src={imgUrl(img.url, widths[1] ?? widths[0])}
            srcSet={imgSrcSet(img.url, widths)}
            sizes={sizes}
            alt={`${title} photo ${i + 1}`}
            // load the current image and its neighbours first
            loading={Math.abs(i - index) <= 1 ? 'eager' : 'lazy'}
            draggable={false}
            onClick={onImageClick}
            className={`h-full w-full shrink-0 ${fit}`}
          />
        ))}
      </div>
    </div>
  )
}

export default function ImageGallery({ images, title }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false) // full screen preview
  const touchStartX = useRef(null)
  const thumbRefs = useRef([])

  const many = images.length > 1
  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length)
  const next = () => setIndex((i) => (i + 1) % images.length)

  // Swipe left or right on a phone
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const distance = touchStartX.current - e.changedTouches[0].clientX
    touchStartX.current = null
    if (Math.abs(distance) < 50) return // too small, it was a tap
    if (distance > 0) next()
    else prev()
  }

  // Keep the active thumbnail visible
  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [index])

  // Keyboard controls and no page scrolling while the preview is open
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, images.length])

  const arrow =
    'absolute top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-2 text-navy shadow transition hover:bg-white'

  return (
    <div>
      {/* Main slider */}
      <div
        className="group relative h-72 overflow-hidden rounded-2xl sm:h-[26rem]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <SlideTrack
          images={images}
          index={index}
          title={title}
          fit="cursor-zoom-in object-cover"
          widths={[960, 1600, 2400]}
          sizes="(min-width: 1024px) 66vw, 100vw"
          onImageClick={() => setOpen(true)}
        />

        {many && (
          <>
            <button onClick={prev} className={`${arrow} left-3 sm:opacity-0 sm:group-hover:opacity-100`} aria-label="Previous image">
              <ChevronLeft size={22} />
            </button>
            <button onClick={next} className={`${arrow} right-3 sm:opacity-0 sm:group-hover:opacity-100`} aria-label="Next image">
              <ChevronRight size={22} />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {many && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.publicId}
              ref={(el) => (thumbRefs.current[i] = el)}
              onClick={() => setIndex(i)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                i === index ? 'border-velvet' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
              aria-label={`Show photo ${i + 1}`}
            >
              <img src={imgUrl(img.url, 240)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Full screen preview, also slides. It uses the sharpest copies. */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button onClick={() => setOpen(false)} className="absolute right-4 top-4 z-10 text-white" aria-label="Close preview">
            <X size={30} />
          </button>

          {many && (
            <>
              <button onClick={prev} className="absolute left-3 z-10 text-white" aria-label="Previous image">
                <ChevronLeft size={40} />
              </button>
              <button onClick={next} className="absolute right-3 z-10 text-white" aria-label="Next image">
                <ChevronRight size={40} />
              </button>
            </>
          )}

          <div className="h-[80vh] w-full max-w-5xl">
            <SlideTrack
              images={images}
              index={index}
              title={title}
              fit="object-contain"
              widths={[1600, 2400]}
              sizes="100vw"
            />
          </div>

          <p className="absolute bottom-4 text-sm text-white">{index + 1} / {images.length}</p>
        </div>
      )}
    </div>
  )
}