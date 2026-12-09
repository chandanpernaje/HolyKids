import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CLASS_THEMES, seriesData } from '../data';
import BookCard from '../components/BookCard';
import { sendBookingEmail } from '../services/emailService';

const CLASS_ORDER = ['playgroup', 'beginner', 'junior', 'senior'];

export default function SeriesPage({ seriesId }) {
  const series = seriesData[seriesId];
  const location = useLocation();
  const brandParam = new URLSearchParams(location.search).get('brand');
  const defaultActiveBrand =
    brandParam === 'holykids' || brandParam === 'aavishkara' ? brandParam : 'all';
  const defaultFormBrand =
    brandParam === 'holykids'
      ? 'Holy Kids'
      : brandParam === 'aavishkara'
        ? 'Aavishkara Global Education'
        : 'Both (Holy Kids & Aavishkara)';

  const [brandSelection, setBrandSelection] = useState({ search: location.search, value: null });
  const activeBrand =
    brandSelection.search === location.search && brandSelection.value
      ? brandSelection.value
      : defaultActiveBrand;
  const setActiveBrand = (val) => setBrandSelection({ search: location.search, value: val });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    schoolName: '',
    city: '',
    district: '',
    address: '',
    selectedSeries: series ? series.title : 'Play Group Series',
    selectedBrand: defaultFormBrand,
    quantity: 1,
    message: '',
    _hp: ''
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [seriesId, location.search]);

  if (!series) return <div>Series not found</div>;

  const brandList = Object.values(series.brands).filter(
    (b) => activeBrand === 'all' || b.brandId === activeBrand
  );

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required.';
    if (!formData.phone.trim() || !/^\+?\d{7,15}$/.test(formData.phone.replace(/[\s-]/g, ''))) newErrors.phone = 'Valid phone number is required.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Valid email is required.';
    if (!formData.address.trim()) newErrors.address = 'Delivery address is required.';
    if (formData.quantity < 1) newErrors.quantity = 'Quantity must be at least 1.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      setSending(true);
      const fullMessage = `
School: ${formData.schoolName || 'N/A'}
City: ${formData.city || 'N/A'}
District: ${formData.district || 'N/A'}
Address: ${formData.address}
Series: ${formData.selectedSeries}
Brand: ${formData.selectedBrand}
Quantity: ${formData.quantity}

Additional Message:
${formData.message}
      `;

      try {
        const result = await sendBookingEmail({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          schoolName: formData.schoolName,
          organization: formData.schoolName,
          topic: `Curriculum Order Enquiry - ${formData.selectedSeries} (${formData.selectedBrand})`,
          message: fullMessage,
          _hp: formData._hp
        });

        if (result.success) {
          setSubmitted(true);
          setFormData({
            name: '',
            phone: '',
            email: '',
            schoolName: '',
            city: '',
            district: '',
            address: '',
            selectedSeries: series.title,
            selectedBrand: 'Both (Holy Kids & Aavishkara)',
            quantity: 1,
            message: '',
            _hp: ''
          });
        } else {
          alert("Notice: " + (result.message || "Failed to submit enquiry. Please try again or call +91 99880 46446."));
        }
      } catch (error) {
        console.error("Submission failed:", error);
        alert("Failed to connect to the mail server. Please contact us directly at theholykidspublication@gmail.com or call +91 99880 46446.");
      } finally {
        setSending(false);
      }
    }
  };

  return (
    <main className={`class-themed theme-${seriesId}`}>
      <section className="series-hero">
        <div className="wrap">
          <div className="class-tabs-row" aria-label="Switch educational class">
            {CLASS_ORDER.map((cid) => {
              const cTheme = CLASS_THEMES[cid];
              const targetSeries = seriesData[cid];
              const targetUrl = brandParam ? `${targetSeries.route}?brand=${brandParam}` : targetSeries.route;
              return (
                <Link
                  key={cid}
                  to={targetUrl}
                  className={`class-tab-btn theme-${cid} ${seriesId === cid ? 'active' : ''}`}
                >
                  <span className="class-dot" aria-hidden="true" />
                  {cTheme.label} ({cTheme.age})
                </Link>
              );
            })}
          </div>

          <span className="class-hero-badge">{series.age}</span>
          <h1>{series.title}</h1>
          <p>{series.description}</p>
          <p style={{ fontSize: '16px', maxWidth: '700px', margin: '0 auto 22px', color: '#607a9e', lineHeight: '1.6' }}>{series.paragraph}</p>
          <a href="#enquiry" className="button class-primary">Buy {series.title}</a>

          <div className="dual-series-tabs" role="tablist" aria-label="Filter by curriculum brand">
            <button
              type="button"
              className={`pill-btn ${activeBrand === 'all' ? 'active' : ''}`}
              onClick={() => setActiveBrand('all')}
            >
              Both Series (Holy Kids & Aavishkara)
            </button>
            <button
              type="button"
              className={`pill-btn ${activeBrand === 'holykids' ? 'active' : ''}`}
              onClick={() => setActiveBrand('holykids')}
            >
              Holy Kids Series
            </button>
            <button
              type="button"
              className={`pill-btn purple ${activeBrand === 'aavishkara' ? 'active' : ''}`}
              onClick={() => setActiveBrand('aavishkara')}
            >
              Aavishkara Global Education Series
            </button>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: '30px' }}>
        <div className="wrap">
          {brandList.map((brandSection) => (
            <div key={brandSection.brandId} className={`brand-section-block ${brandSection.brandId}`}>
              <div className="brand-section-header">
                <div className="brand-section-title-group">
                  <img src={brandSection.logo} alt={brandSection.brandName} />
                  <div>
                    <h2>{brandSection.brandName} — {series.title}</h2>
                    <div className="brand-section-tagline">{brandSection.tagline}</div>
                  </div>
                </div>
                <span className="age">{series.age}</span>
              </div>

              <div className="book-columns">
                <div>
                  <h3 className="column-title"><span>📖</span> Reader Books</h3>
                  <div className="book-grid">
                    {brandSection.books.reader.map((book) => (
                      <BookCard
                        key={book.id}
                        book={{ ...book, brandName: brandSection.brandName, seriesId }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="column-title"><span>✏️</span> Practice Books</h3>
                  <div className="book-grid">
                    {brandSection.books.practice.map((book) => (
                      <BookCard
                        key={book.id}
                        book={{ ...book, brandName: brandSection.brandName, seriesId }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="enquiry" className="enquiry-section">
        <div className="wrap">
          <div className="enquiry-form-wrapper">
            <h2>Interested in the {series.title}?</h2>
            <p>Fill out the form below and we will get back to you with purchase details.</p>

            {submitted ? (
              <div style={{ background: 'linear-gradient(135deg, #e5f7e3 0%, #f0faf0 100%)', padding: '40px 30px', borderRadius: '16px', textAlign: 'center', border: '1px solid #b8e6b0' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                <h3 style={{ color: '#1c9b45', fontSize: '22px', margin: '0 0 12px', fontFamily: '"Baloo 2", cursive' }}>Thank You!</h3>
                <p style={{ color: '#2d8a4e', fontSize: '16px', margin: '0 0 20px', lineHeight: '1.6' }}>
                  Your enquiry has been submitted successfully.<br />Our team will contact you shortly with purchase details.
                </p>
                <p style={{ color: '#607a9e', fontSize: '14px', margin: '0 0 20px' }}>A confirmation email has also been sent to your inbox.</p>
                <button type="button" onClick={() => setSubmitted(false)} className="button class-primary" style={{ fontSize: '14px', padding: '10px 24px' }}>
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="form-grid" noValidate>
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
                <div className="form-group" style={{ marginBottom: errors.name ? '10px' : '20px' }}>
                  <label>Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your Name" style={{ borderColor: errors.name ? 'var(--pink)' : '' }} />
                  {errors.name && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.name}</span>}
                </div>
                <div className="form-group" style={{ marginBottom: errors.phone ? '10px' : '20px' }}>
                  <label>Phone Number</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Your Phone Number" style={{ borderColor: errors.phone ? 'var(--pink)' : '' }} />
                  {errors.phone && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.phone}</span>}
                </div>
                <div className="form-group full" style={{ marginBottom: errors.email ? '10px' : '20px' }}>
                  <label>Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Your Email Address" style={{ borderColor: errors.email ? 'var(--pink)' : '' }} />
                  {errors.email && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.email}</span>}
                </div>
                <div className="form-group full" style={{ marginBottom: '20px' }}>
                  <label>School Name</label>
                  <input type="text" name="schoolName" value={formData.schoolName} onChange={handleChange} placeholder="Your School Name" />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label>City</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="Your City" />
                </div>
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label>District</label>
                  <input type="text" name="district" value={formData.district} onChange={handleChange} placeholder="Your District" />
                </div>
                <div className="form-group full" style={{ marginBottom: errors.address ? '10px' : '20px' }}>
                  <label>Address</label>
                  <textarea name="address" value={formData.address} onChange={handleChange} placeholder="Your Delivery Address" style={{ borderColor: errors.address ? 'var(--pink)' : '' }}></textarea>
                  {errors.address && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.address}</span>}
                </div>
                <div className="form-group">
                  <label>Selected Series</label>
                  <select name="selectedSeries" value={formData.selectedSeries} onChange={handleChange}>
                    <option value="Play Group Series">Play Group Series</option>
                    <option value="Beginner Series">Beginner Series</option>
                    <option value="Junior Series">Junior Series</option>
                    <option value="Senior Series">Senior Series</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Curriculum Brand</label>
                  <select name="selectedBrand" value={formData.selectedBrand} onChange={handleChange}>
                    <option value="Both (Holy Kids & Aavishkara)">Both (Holy Kids & Aavishkara)</option>
                    <option value="Holy Kids">Holy Kids</option>
                    <option value="Aavishkara Global Education">Aavishkara Global Education</option>
                  </select>
                </div>
                <div className="form-group full" style={{ marginBottom: errors.quantity ? '10px' : '20px' }}>
                  <label>Quantity (Sets)</label>
                  <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} min="1" style={{ borderColor: errors.quantity ? 'var(--pink)' : '' }} />
                  {errors.quantity && <span style={{ color: 'var(--pink)', fontSize: '13px', marginTop: '5px', display: 'block' }}>{errors.quantity}</span>}
                </div>
                <div className="form-group full">
                  <label>Message / Additional Requirement</label>
                  <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Any special requests?"></textarea>
                </div>
                <div className="form-group full">
                  <button type="submit" className="button class-primary submit-btn" disabled={sending}>
                    {sending ? 'Sending...' : 'Send Enquiry'}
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
