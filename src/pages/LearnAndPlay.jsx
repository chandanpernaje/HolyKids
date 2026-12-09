import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Sparkles, Gamepad2, Play, ArrowRight } from 'lucide-react';
import { CLASS_THEMES } from '../data';

const CLASS_CARDS = [
  {
    id: 'playgroup',
    title: 'Play Group',
    age: 'PLAY GROUP',
    route: '/play-group',
    description: 'First strokes, joyful rhymes, colour matching, and playful sensory discovery.'
  },
  {
    id: 'beginner',
    title: 'Beginner (Pre-KG)',
    age: 'PRE-KG',
    route: '/beginner',
    description: 'Alphabet tracing, phonics sounds, basic numbers, and beginner rhymes.'
  },
  {
    id: 'junior',
    title: 'Junior (LKG)',
    age: 'LKG',
    route: '/junior',
    description: 'Simple word games, counting activities, and engaging storytime videos.'
  },
  {
    id: 'senior',
    title: 'Senior (UKG)',
    age: 'UKG',
    route: '/senior',
    description: 'Reading comprehension, math puzzles, EVS discoveries, and school readiness.'
  }
];

export default function LearnAndPlay() {
  const [selectedClass, setSelectedClass] = useState('playgroup');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const activeCard = CLASS_CARDS.find((c) => c.id === selectedClass) || CLASS_CARDS[0];
  const activeTheme = CLASS_THEMES[selectedClass] || CLASS_THEMES.playgroup;

  return (
    <main style={{backgroundColor: 'var(--paper)', minHeight: '80vh'}}>
      <section className="why" style={{paddingTop: '60px'}}>
        <div className="wrap why-grid">
          <div className="book-window">
            <img src="/holykids-poster.png" alt="HolyKids learning collection" />
          </div>
          <div className="why-copy">
            <div className="section-label">Interactive Learning</div>
            <h1 className="section-title" style={{fontSize: '48px', marginBottom: '15px'}}>Learn & Play</h1>
            <p className="section-sub" style={{marginBottom: '15px'}}>At HolyKids, education is an interactive experience. Explore our digital resources, activities, and games that bring our books to life.</p>
            <a href="https://play.google.com/store/apps/details?id=school.theholykids.qr" target="_blank" rel="noreferrer" className="button primary" style={{marginBottom: '30px', display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#327ed3', boxShadow: '0 5px 0 #1b5394'}}>📱 Get the HolyKids Mobile App</a>
            
            <div className="lp-inline-links" aria-label="Curriculum, training, and activity links">
              <Link to="/what-we-do" className="lp-inline-card">
                <span className="lp-inline-icon" aria-hidden="true"><GraduationCap size={18} /></span>
                <span className="lp-inline-text">
                  <strong>What We Do</strong>
                  <small>Teacher training & kits</small>
                </span>
                <ArrowRight size={15} className="lp-inline-arrow" />
              </Link>

              <Link to="/how-it-works" className="lp-inline-card purple">
                <span className="lp-inline-icon" aria-hidden="true"><Sparkles size={18} /></span>
                <span className="lp-inline-text">
                  <strong>How It Works</strong>
                  <small>4-step academic model</small>
                </span>
                <ArrowRight size={15} className="lp-inline-arrow" />
              </Link>

              <a href="#activities" className="lp-inline-card blue">
                <span className="lp-inline-icon" aria-hidden="true"><Gamepad2 size={18} /></span>
                <span className="lp-inline-text">
                  <strong>Fun Activities</strong>
                  <small>Games, rhymes & worksheets</small>
                </span>
                <ArrowRight size={15} className="lp-inline-arrow" />
              </a>

              <Link to="/what-we-do#training-videos" className="lp-inline-card green">
                <span className="lp-inline-icon" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
                <span className="lp-inline-text">
                  <strong>Learning Videos</strong>
                  <small>Watch training & demo videos</small>
                </span>
                <ArrowRight size={15} className="lp-inline-arrow" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="activities" style={{background: '#fff'}}>
        <div className="wrap">
          <h2 className="section-title">Explore by Series</h2>
          <p className="section-sub" style={{marginBottom: '24px'}}>Select a class below to explore tailored activities, videos, and books.</p>

          <div className="class-tabs-row" role="tablist" aria-label="Select class level">
            {CLASS_CARDS.map((cls) => (
              <button
                key={cls.id}
                type="button"
                role="tab"
                aria-selected={selectedClass === cls.id}
                className={`class-tab-btn theme-${cls.id} ${selectedClass === cls.id ? 'active' : ''}`}
                onClick={() => setSelectedClass(cls.id)}
              >
                <span className="class-dot" aria-hidden="true" />
                {cls.title}
              </button>
            ))}
          </div>

          <div className={`lp-selected-banner theme-${selectedClass}`}>
            <div>
              <h3>{activeCard.title} — {activeTheme.colorName} Series Highlight</h3>
              <p>{activeCard.description}</p>
            </div>
            <Link
              to={activeCard.route}
              className="button"
              style={{
                background: activeTheme.primary,
                color: '#fff',
                boxShadow: `0 4px 0 ${activeTheme.dark}`
              }}
            >
              Open {activeTheme.label} Books →
            </Link>
          </div>
          
          <div className="lp-series-grid">
            {CLASS_CARDS.map((cls) => {
              const isSelected = selectedClass === cls.id;
              return (
                <div
                  key={cls.id}
                  className={`lp-class-card theme-${cls.id} ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedClass(cls.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedClass(cls.id);
                    }
                  }}
                >
                  <span className="lp-class-pill">{cls.age}</span>
                  <h3>{cls.title}</h3>
                  <p>{cls.description}</p>
                  <Link
                    to={cls.route}
                    className="lp-class-btn"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View Books →
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
