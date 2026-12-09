import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, X } from 'lucide-react';

export default function ImageSlider({ images = [] }) {
  const slides = images.map((item, idx) =>
    typeof item === 'string'
      ? { src: item, label: idx === 0 ? 'Cover Page' : `Page ${idx + 1}` }
      : item
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const touchStartX = useRef(null);

  const safeIndex = currentIndex < slides.length ? currentIndex : 0;

  useEffect(() => {
    if (!zoomOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowRight' && slides.length > 1) {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
      }
      if (e.key === 'ArrowLeft' && slides.length > 1) {
        setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoomOpen, slides.length]);

  if (slides.length === 0) return null;

  const activeSlide = slides[safeIndex];
  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || slides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) nextSlide();
      else prevSlide();
    }
  };

  return (
    <div className="slider-wrapper">
      <div
        className="slider-container"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <span className="slider-badge">{activeSlide.label}</span>
        {slides.length > 1 && (
          <span className="slider-counter">{safeIndex + 1} / {slides.length}</span>
        )}
        <button
          type="button"
          className="slider-zoom-btn"
          onClick={() => setZoomOpen(true)}
          aria-label="Zoom image fullscreen"
          title="Tap to view larger"
        >
          <ZoomIn size={16} />
        </button>

        {slides.length > 1 && (
          <button type="button" className="slider-btn prev" onClick={prevSlide} aria-label="Previous image">
            <ChevronLeft size={20} />
          </button>
        )}
        <img
          src={activeSlide.src}
          alt={activeSlide.label || `Slide ${safeIndex + 1}`}
          onClick={() => setZoomOpen(true)}
          style={{ cursor: 'zoom-in' }}
        />
        {slides.length > 1 && (
          <button type="button" className="slider-btn next" onClick={nextSlide} aria-label="Next image">
            <ChevronRight size={20} />
          </button>
        )}
      </div>

      {slides.length > 1 && (
        <div className="thumbnails" aria-label="Book page thumbnails">
          {slides.map((slide, idx) => (
            <button
              key={`${slide.src}-${idx}`}
              type="button"
              className={`thumb-item ${idx === safeIndex ? 'active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
              title={slide.label}
            >
              <img src={slide.src} alt={slide.label || `Thumbnail ${idx + 1}`} />
              <span>{slide.shortLabel || slide.label}</span>
            </button>
          ))}
        </div>
      )}

      {zoomOpen && (
        <div
          className="lightbox-backdrop"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged book page view"
        >
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-topbar">
              <span>{activeSlide.label} ({safeIndex + 1} / {slides.length})</span>
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setZoomOpen(false)}
                aria-label="Close zoomed view"
              >
                <X size={20} />
              </button>
            </div>
            <div
              className="lightbox-stage"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {slides.length > 1 && (
                <button type="button" className="slider-btn prev" onClick={prevSlide} aria-label="Previous page">
                  <ChevronLeft size={22} />
                </button>
              )}
              <img src={activeSlide.src} alt={activeSlide.label || 'Book page'} />
              {slides.length > 1 && (
                <button type="button" className="slider-btn next" onClick={nextSlide} aria-label="Next page">
                  <ChevronRight size={22} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
