import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { getBookById } from '../data';

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const bookMatch = location.pathname.startsWith('/book/')
    ? getBookById(location.pathname.replace('/book/', ''))
    : null;

  const activeClassId =
    location.pathname === '/play-group' || location.pathname === '/playgroup'
      ? 'playgroup'
      : location.pathname === '/beginner'
        ? 'beginner'
        : location.pathname === '/junior'
          ? 'junior'
          : location.pathname === '/senior'
            ? 'senior'
            : bookMatch?.seriesId || null;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setIsMenuOpen(false);
    }
  };

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/play-group', label: 'Play Group', classId: 'playgroup' },
    { to: '/beginner', label: 'Beginner', classId: 'beginner' },
    { to: '/junior', label: 'Junior', classId: 'junior' },
    { to: '/senior', label: 'Senior', classId: 'senior' },
    { to: '/learn-and-play', label: 'Learn & Play' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact Us' }
  ];

  return (
    <>
      <div className="notice">🌈 Aavishkara Global Education</div>
      <header>
        <div className="wrap header-brand-row">
          <Link to="/" aria-label="Aavishkara Global Education home" className="brand-lockup">
            <img className="logo aavishkara-logo" src="/aavishkara-logo.png" alt="Aavishkara Global Education" />
            <span className="brand-tagline">A joyful start to learning</span>
          </Link>

          <form className="search header-desktop-search" onSubmit={handleSearchSubmit}>
            <input
              aria-label="Search"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" aria-label="Search">⌕</button>
          </form>

          <div className="header-right-group">
            <Link to="/" aria-label="HolyKids home" className="brand-lockup brand-lockup-right">
              <img className="logo holykids-logo" src="/holykids-logo.png" alt="HolyKids" />
              <span className="brand-tagline">Gift your children - secure future with quality education.</span>
            </Link>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        <div className="header-nav-strip">
          <div className="wrap">
            <nav className={`links ${isMenuOpen ? 'open' : ''}`} aria-label="Primary Navigation">
              {navItems.map((item) => {
                const isActive = item.classId
                  ? activeClassId === item.classId
                  : location.pathname === item.to;
                const classNames = [
                  item.classId ? `nav-class-link theme-${item.classId}` : '',
                  isActive ? 'active-link' : ''
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={classNames}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.classId && <span className="class-dot" aria-hidden="true" />}
                    {item.label}
                  </Link>
                );
              })}
              <a href="tel:9988046446" className="nav-phone" onClick={() => setIsMenuOpen(false)}>
                📞 9988046446
              </a>

              <form className="search mobile-search" onSubmit={handleSearchSubmit}>
                <input
                  aria-label="Search books"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" aria-label="Search">⌕</button>
              </form>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
