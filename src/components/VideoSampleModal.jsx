import { useEffect, useState } from 'react';
import { X, Play, Film, ArrowDown } from 'lucide-react';
import { extractYouTubeId } from '../data';

export default function VideoSampleModal({
  isOpen,
  onClose,
  bookTitle,
  seriesName,
  brandName,
  videos = [],
  initialIndex = 0,
  themeClass = '',
  onRequestDemo
}) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const safeIndex = selectedIndex < videos.length ? selectedIndex : 0;
  const activeVideo = videos[safeIndex] || null;
  const youtubeId = activeVideo
    ? extractYouTubeId(activeVideo.youtubeId || activeVideo.url || activeVideo.src)
    : null;

  return (
    <div
      className={`video-modal-backdrop ${themeClass}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="video-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="video-modal-header">
          <div className="video-modal-heading">
            <span className="video-modal-badge">
              <Film size={13} /> {brandName ? `${brandName} • ` : ''}{seriesName}
            </span>
            <h3 id="video-modal-title">Video Samples — {bookTitle}</h3>
          </div>
          <button
            type="button"
            className="video-modal-close"
            onClick={onClose}
            aria-label="Close video popup"
          >
            <X size={20} />
          </button>
        </div>

        {videos.length > 0 && activeVideo ? (
          <div className="video-modal-body">
            <div className="video-player-stage">
              <div className="video-aspect-box">
                {youtubeId ? (
                  <iframe
                    key={youtubeId}
                    src={`https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1&autoplay=1`}
                    title={activeVideo.title || `${bookTitle} demo video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : activeVideo.src ? (
                  <video
                    key={activeVideo.src}
                    controls
                    playsInline
                    autoPlay
                    preload="metadata"
                  >
                    <source src={activeVideo.src} type="video/mp4" />
                    Your browser does not support embedded video playback.
                  </video>
                ) : (
                  <div className="video-empty-stage">
                    <p>Video source is not configured for this item yet.</p>
                  </div>
                )}
              </div>

              <div className="video-active-meta">
                <h4>{activeVideo.title || `Demo Video ${safeIndex + 1}`}</h4>
                {activeVideo.description && <p>{activeVideo.description}</p>}
              </div>
            </div>

            <div className="video-playlist-panel" aria-label="Available demo videos">
              <div className="video-playlist-title">
                Available Videos ({videos.length})
              </div>
              <div className="video-playlist-items">
                {videos.map((vid, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={vid.id || idx}
                      type="button"
                      className={`video-playlist-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedIndex(idx)}
                    >
                      <span className="video-item-num">
                        {isActive ? <Play size={13} fill="currentColor" /> : idx + 1}
                      </span>
                      <span className="video-item-text">
                        <strong>{vid.title || `Demo Video ${idx + 1}`}</strong>
                        {vid.duration && <small>{vid.duration}</small>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="video-modal-empty">
            <div className="video-modal-empty-icon" aria-hidden="true">🎬</div>
            <h4>Demo Videos Being Added for This Book</h4>
            <p>
              Digital learning demonstration videos specific to <strong>{bookTitle}</strong> are being prepared for this catalog. Meanwhile, schools can scan the QR code inside the printed book with the HolyKids App or request a live school demonstration.
            </p>
            <div className="video-modal-empty-actions">
              {onRequestDemo && (
                <button
                  type="button"
                  className="button class-primary"
                  onClick={() => {
                    onClose();
                    onRequestDemo();
                  }}
                >
                  Request Live School Demo <ArrowDown size={16} />
                </button>
              )}
              <button type="button" className="button ghost" onClick={onClose}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
