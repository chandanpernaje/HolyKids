import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Play } from 'lucide-react';
import { getBookById } from '../data';
import { sendBookingEmail } from '../services/emailService';
import ImageSlider from '../components/ImageSlider';
import VideoSampleModal from '../components/VideoSampleModal';

export default function BookDetails() {
  const { bookId } = useParams();
  const book = getBookById(bookId);

  const [galleryTabState, setGalleryTabState] = useState({ bookId, tab: 'all' });
  const galleryTab = galleryTabState.bookId === bookId ? galleryTabState.tab : 'all';
  const setGalleryTab = (tab) => setGalleryTabState({ bookId, tab });

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoInitialIndex, setVideoInitialIndex] = useState(0);
  const [videoModalSession, setVideoModalSession] = useState(0);
  const [pdfNoticeBookId, setPdfNoticeBookId] = useState(null);
  const pdfUnavailableMsg = pdfNoticeBookId === bookId;

  const [formData, setFormData] = useState({ quantity: 1, name: '', email: '', phone: '', _hp: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [bookId]);

  if (!book) {
    return (
      <div className="wrap" style={{ padding: '100px 0', textAlign: 'center' }}>
        <h2>Book not found</h2>
        <Link to="/">Return to Home</Link>
      </div>
    );
  }

  // Build book-specific gallery strictly from this book's own assets (never mixing other books)
  const seenSrc = new Set();
  const allSlides = [];
  const pushSlide = (src, label, shortLabel, kind) => {
    if (!src || seenSrc.has(src)) return;
    seenSrc.add(src);
    allSlides.push({ src, label, shortLabel, kind });
  };

  pushSlide(book.coverImage, 'Book Cover', 'Cover', 'cover');
  (book.samplePages || []).forEach((src, idx) => {
    pushSlide(src, `Sample Page ${idx + 1}`, `Sample ${idx + 1}`, 'sample');
  });
  (book.previewImages || []).forEach((src, idx) => {
    pushSlide(src, `Book Preview ${idx + 1}`, `Preview ${idx + 1}`, 'preview');
  });

  const sampleSlides = allSlides.filter((s) => s.kind === 'sample');
  const previewSlides = allSlides.filter((s) => s.kind === 'preview');
  const activeSlides =
    galleryTab === 'cover'
      ? allSlides.filter((s) => s.kind === 'cover')
      : galleryTab === 'samples'
        ? sampleSlides
        : galleryTab === 'previews'
          ? previewSlides
          : allSlides;

  const bookVideos = book.videos || [];
  const mp4SampleIndex = bookVideos.findIndex((v) => v.type === 'mp4');
  const watchSamplesIndex = mp4SampleIndex !== -1 ? mp4SampleIndex : 0;

  const openVideoModal = (index = 0) => {
    setVideoInitialIndex(index);
    setVideoModalSession((s) => s + 1);
    setVideoModalOpen(true);
  };

  const scrollToRequestForm = () => {
    const el = document.getElementById('request-book');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (formData.quantity < 1) newErrors.quantity = 'Quantity must be at least 1.';
    if (!formData.name.trim()) newErrors.name = 'Name is required.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email is required.';
    if (!formData.phone.trim() || !/^\+?\d{7,15}$/.test(formData.phone.replace(/[\s-]/g, ''))) newErrors.phone = 'Valid phone number is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      setSending(true);
      try {
        const result = await sendBookingEmail({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          topic: `Book Request - ${book.title} (${book.brandName ? `${book.brandName} - ` : ''}${book.seriesName})`,
          message: `Book: ${book.title}\nBrand: ${book.brandName || 'Holy Kids'}\nSeries: ${book.seriesName}\nQuantity: ${formData.quantity}\nPhone: ${formData.phone}`,
          _hp: formData._hp
        });

        if (result.success) {
          setSubmitted(true);
          setFormData({ quantity: 1, name: '', email: '', phone: '', _hp: '' });
        } else {
          alert("Notice: " + (result.message || "Failed to send request. Please try again or call +91 99880 46446."));
        }
      } catch (error) {
        console.error("Submission failed:", error);
        alert("Failed to deliver your request. Please contact us directly at theholykidspublication@gmail.com or call +91 99880 46446.");
      } finally {
        setSending(false);
      }
    }
  };

  return (
    <main className={`book-details-page class-themed theme-${book.seriesId}`} style={{ backgroundColor: 'var(--paper)', minHeight: '80vh', padding: '30px 0 60px' }}>
      <div className="wrap">
        <div className="breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to={book.seriesRoute || `/${book.seriesId}`}>{book.brandName ? `${book.brandName} — ${book.seriesName}` : book.seriesName}</Link>
          <span>›</span>
          <span style={{ color: 'var(--class-text)', fontWeight: '800' }}>{book.title}</span>
        </div>

        <div className="book-details-wrapper">
          <div className="book-gallery">
            {(sampleSlides.length > 0 || previewSlides.length > 0) && (
              <div className="gallery-filter-pills" role="tablist" aria-label="Book images filter">
                <button
                  type="button"
                  role="tab"
                  aria-selected={galleryTab === 'all'}
                  className={`gallery-pill ${galleryTab === 'all' ? 'active' : ''}`}
                  onClick={() => setGalleryTab('all')}
                >
                  All ({allSlides.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={galleryTab === 'cover'}
                  className={`gallery-pill ${galleryTab === 'cover' ? 'active' : ''}`}
                  onClick={() => setGalleryTab('cover')}
                >
                  Cover
                </button>
                {sampleSlides.length > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={galleryTab === 'samples'}
                    className={`gallery-pill ${galleryTab === 'samples' ? 'active' : ''}`}
                    onClick={() => setGalleryTab('samples')}
                  >
                    Sample Pages ({sampleSlides.length})
                  </button>
                )}
                {previewSlides.length > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={galleryTab === 'previews'}
                    className={`gallery-pill ${galleryTab === 'previews' ? 'active' : ''}`}
                    onClick={() => setGalleryTab('previews')}
                  >
                    Previews ({previewSlides.length})
                  </button>
                )}
              </div>
            )}

            <ImageSlider key={`${bookId}-${galleryTab}`} images={activeSlides} />

            {sampleSlides.length === 0 && previewSlides.length === 0 && (
              <p className="gallery-ready-note">
                Showing official cover for <strong>{book.title}</strong>. Book-specific sample pages can be added anytime in <code>src/data.js</code>.
              </p>
            )}

            <div className="book-media-actions">
              {book.pdfPreview ? (
                <a
                  href={book.pdfPreview}
                  target="_blank"
                  rel="noreferrer"
                  className="button ghost"
                >
                  <FileText size={16} /> Open PDF
                </a>
              ) : (
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => setPdfNoticeBookId(pdfUnavailableMsg ? null : bookId)}
                >
                  <FileText size={16} /> Open PDF
                </button>
              )}

              <button
                type="button"
                className="button class-primary"
                onClick={() => openVideoModal(watchSamplesIndex)}
              >
                <Play size={16} fill="currentColor" /> Watch Video Samples{bookVideos.length > 0 ? ` (${bookVideos.length})` : ''}
              </button>
            </div>

            {pdfUnavailableMsg && !book.pdfPreview && (
              <div className="pdf-notice-box" role="status">
                Sample PDF for <strong>{book.title}</strong> is not uploaded yet. Please submit the request form below or call <a href="tel:9988046446">+91 99880 46446</a> for a sample PDF copy.
              </div>
            )}
          </div>

          <div className="book-info">
            <h1>{book.title}</h1>
            <div className="book-meta">
              {book.brandName && <span>{book.brandName}</span>}
              <span className="class-pill-meta">{book.seriesName}</span>
              <span>{book.type}</span>
              <span className="subject">{book.subject}</span>
            </div>

            <div className="book-desc">
              <p>{book.shortDesc}</p>
              <p>This beautifully designed {book.type.toLowerCase()} provides an engaging way for children to learn {book.subject}. The pages are filled with colorful illustrations and activities tailored for kindergarten learning.</p>
            </div>

            <div className="book-videos-box">
              <div className="book-videos-header">
                <h4>▶ Digital Learning Demonstration Videos</h4>
                <button
                  type="button"
                  className="book-videos-open-link"
                  onClick={() => openVideoModal(0)}
                >
                  Open Video Player →
                </button>
              </div>
              {bookVideos.length > 0 ? (
                <div className="book-videos-list">
                  {bookVideos.map((vid, idx) => (
                    <button
                      key={vid.id || idx}
                      type="button"
                      className="book-video-row"
                      onClick={() => openVideoModal(idx)}
                    >
                      <span className="book-video-play"><Play size={14} fill="currentColor" /></span>
                      <span className="book-video-meta">
                        <strong>{vid.title || `Demo Video ${idx + 1}`}</strong>
                        {vid.description && <small>{vid.description}</small>}
                      </span>
                      {vid.duration && <span className="book-video-dur">{vid.duration}</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="book-videos-empty-note">
                  Demo videos for <strong>{book.title}</strong> will appear here as soon as book-specific links are added. Click <strong>Watch Video Samples</strong> to preview player details or request a live school demonstration.
                </p>
              )}
            </div>

            <div className="promo-box">
              <div className="promo-icon">📱</div>
              <div>
                <h4>Interactive QR Code Included</h4>
                <p>Scan the QR code printed in this book to unlock companion learning videos on the HolyKids YouTube channel and Mobile App!</p>
                <a href="https://play.google.com/store/apps/details?id=school.theholykids.qr" target="_blank" rel="noreferrer">📱 Get it on Google Play</a>
              </div>
            </div>

            <div className="action-buttons">
              <a href="#request-book" className="button class-primary">Request This Book</a>
            </div>
          </div>
        </div>
      </div>

      <VideoSampleModal
        key={`${bookId}-${videoModalSession}`}
        isOpen={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        bookTitle={book.title}
        seriesName={book.seriesName}
        brandName={book.brandName}
        videos={bookVideos}
        initialIndex={videoInitialIndex}
        themeClass={`theme-${book.seriesId}`}
        onRequestDemo={scrollToRequestForm}
      />

      <section id="request-book" className="enquiry-section" style={{ marginTop: '40px' }}>
        <div className="wrap">
          <div className="enquiry-form-wrapper" style={{ boxShadow: '0 10px 40px #173a6f11' }}>
            <h2>Need a Replacement or Sample?</h2>
            <p>Schools and educators can request specific books. We will notify our team via email.</p>

            {submitted ? (
              <div style={{ background: 'linear-gradient(135deg, #e5f7e3 0%, #f0faf0 100%)', padding: '40px 30px', borderRadius: '16px', textAlign: 'center', border: '1px solid #b8e6b0' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                <h3 style={{ color: '#1c9b45', fontSize: '22px', margin: '0 0 12px', fontFamily: '"Baloo 2", cursive' }}>Thank You!</h3>
                <p style={{ color: '#2d8a4e', fontSize: '16px', margin: '0 0 20px', lineHeight: '1.6' }}>
                  Your book request has been sent successfully to our team.<br />We will get back to you shortly with all the details.
                </p>
                <p style={{ color: '#607a9e', fontSize: '14px', margin: '0 0 20px' }}>A confirmation email has also been sent to your inbox.</p>
                <button type="button" onClick={() => setSubmitted(false)} className="button class-primary" style={{ fontSize: '14px', padding: '10px 24px' }}>
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="form-grid" noValidate>
                {/* Invisible honeypot field - traps automated bots */}
                <div style={{ display: 'none', position: 'absolute', left: '-9999px', opacity: 0 }} aria-hidden="true">
                  <input
                    type="text"
                    name="_hp"
                    value={formData._hp}
                    onChange={handleChange}
                    tabIndex="-1"
                    autoComplete="off"
                  />
                </div>
                <div className="form-group">
                  <label>Selected Series</label>
                  <input type="text" value={book.seriesName} readOnly style={{ background: '#f0f4f8' }} />
                </div>
                <div className="form-group">
                  <label>Selected Book</label>
                  <input type="text" value={book.title} readOnly style={{ background: '#f0f4f8' }} />
                </div>
                <div className="form-group" style={{ marginBottom: errors.quantity ? '10px' : '20px' }}>
                  <label>Quantity</label>
                  <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="1" style={{ borderColor: errors.quantity ? 'var(--pink)' : '' }} />
                  {errors.quantity && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.quantity}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: errors.name ? '10px' : '20px' }}>
                  <label>Your Name / School Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="E.g., Sunrise Kindergarten" style={{ borderColor: errors.name ? 'var(--pink)' : '' }} />
                  {errors.name && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.name}</span>}
                </div>
                <div className="form-group full" style={{ marginBottom: errors.email ? '10px' : '20px' }}>
                  <label>Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="school@email.com" style={{ borderColor: errors.email ? 'var(--pink)' : '' }} />
                  {errors.email && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.email}</span>}
                </div>
                <div className="form-group full" style={{ marginBottom: errors.phone ? '10px' : '20px' }}>
                  <label>Contact Details / Phone</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number" style={{ borderColor: errors.phone ? 'var(--pink)' : '' }} />
                  {errors.phone && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.phone}</span>}
                </div>
                <div className="form-group full">
                  <button type="submit" className="button class-primary submit-btn" disabled={sending}>
                    {sending ? 'Sending...' : 'Send Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
