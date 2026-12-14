export const CLASS_THEMES = {
  playgroup: {
    id: 'playgroup',
    label: 'Play Group',
    shortLabel: 'Playgroup',
    age: 'PLAY GROUP',
    colorName: 'Pink',
    primary: '#e12d66',
    dark: '#b01c4b',
    softBg: '#fff1f5',
    softBorder: '#ffc7d8',
    pillBg: '#ffe4ed',
    text: '#ad1447'
  },
  beginner: {
    id: 'beginner',
    label: 'Beginner',
    shortLabel: 'Beginner',
    age: 'PRE-KG',
    colorName: 'Blue',
    primary: '#2563eb',
    dark: '#1647b5',
    softBg: '#eef6ff',
    softBorder: '#bfd9ff',
    pillBg: '#dbeafe',
    text: '#1d4ed8'
  },
  junior: {
    id: 'junior',
    label: 'Junior',
    shortLabel: 'Junior',
    age: 'LKG',
    colorName: 'Green',
    primary: '#169644',
    dark: '#0f682f',
    softBg: '#eefbf2',
    softBorder: '#b7e7c8',
    pillBg: '#dcfce7',
    text: '#15803d'
  },
  senior: {
    id: 'senior',
    label: 'Senior',
    shortLabel: 'Senior',
    age: 'UKG',
    colorName: 'Orange',
    primary: '#ea580c',
    dark: '#c2410c',
    softBg: '#fff4ec',
    softBorder: '#ffd0b5',
    pillBg: '#ffedd5',
    text: '#c2410c'
  }
};

export const extractYouTubeId = (value) => {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

export const DEFAULT_DEMO_VIDEOS = [
  {
    id: 'demo-yt-1',
    title: 'Before, After, and Between Using Numbers (YouTube)',
    type: 'youtube',
    youtubeId: '3LoTdvAdujo',
    url: 'https://www.youtube.com/watch?v=3LoTdvAdujo&list=PLQhAn-m00PMQ&index=36',
    duration: 'YouTube',
    description: 'Interactive digital learning demonstration played directly inside the embedded YouTube player.'
  },
  {
    id: 'demo-mp4-1',
    title: 'Interactive Book Demo — Video Sample',
    type: 'mp4',
    src: '/videos/beginner-maths-before-after-between.mp4',
    duration: 'HD Video',
    description: 'Direct HD sample video played inside the page popup.'
  }
];

const BEGINNER_BOOK_VIDEOS = {
  'b-english-reader': [
    {
      id: 'b-eng-vid-a',
      title: 'Alphabet "A" — Literacy & Phonics Lesson',
      type: 'mp4',
      src: '/videos/beginner-english-alphabet-a.mp4',
      duration: '2:24',
      description: 'Official Beginner Literacy & Phonics Reader video lesson for letter A.'
    },
    {
      id: 'b-eng-vid-d',
      title: 'Alphabet "D" — Literacy & Phonics Lesson',
      type: 'mp4',
      src: '/videos/beginner-english-alphabet-d.mp4',
      duration: '2:19',
      description: 'Official Beginner Literacy & Phonics Reader video lesson for letter D.'
    },
    {
      id: 'b-eng-vid-i',
      title: 'Alphabet "I" — Literacy & Phonics Lesson',
      type: 'mp4',
      src: '/videos/beginner-english-alphabet-i.mp4',
      duration: '2:28',
      description: 'Official Beginner Literacy & Phonics Reader video lesson for letter I.'
    }
  ],
  'b-maths-reader': [
    {
      id: 'b-maths-yt-1',
      title: 'Before, After, and Between Using Numbers (YouTube)',
      type: 'youtube',
      youtubeId: '3LoTdvAdujo',
      url: 'https://www.youtube.com/watch?v=3LoTdvAdujo&list=PLQhAn-m00PMQ&index=36',
      duration: '3:21',
      description: 'Beginner Math & Logic Reader lesson played directly inside the embedded YouTube player.'
    },
    {
      id: 'b-maths-mp4-1',
      title: 'Before, After, and Between Using Numbers',
      type: 'mp4',
      src: '/videos/beginner-maths-before-after-between.mp4',
      duration: '3:21',
      description: 'Official Beginner Math & Logic Reader video lesson on Before, After & Between.'
    },
    {
      id: 'b-maths-mp4-2',
      title: 'More and Less',
      type: 'mp4',
      src: '/videos/beginner-maths-more-or-less.mp4',
      duration: '1:24',
      description: 'Official Beginner Math & Logic Reader video lesson comparing more and less.'
    },
    {
      id: 'b-maths-mp4-3',
      title: 'Near and Far',
      type: 'mp4',
      src: '/videos/beginner-maths-near-and-far.mp4',
      duration: '1:03',
      description: 'Official Beginner Math & Logic Reader video lesson on near and far concepts.'
    },
    {
      id: 'b-maths-mp4-4',
      title: 'Basic Shapes — Square',
      type: 'mp4',
      src: '/videos/beginner-maths-square-shape.mp4',
      duration: '1:22',
      description: 'Official Beginner Math & Logic Reader video lesson on the Square shape.'
    },
    {
      id: 'b-maths-mp4-5',
      title: 'Matching the Shapes',
      type: 'mp4',
      src: '/videos/beginner-maths-matching-shapes.mp4',
      duration: '1:00',
      description: 'Official Beginner Math & Logic Reader shape matching demonstration.'
    },
    {
      id: 'b-maths-mp4-6',
      title: 'Introduction of Colour White',
      type: 'mp4',
      src: '/videos/beginner-maths-colour-white.mp4',
      duration: '1:07',
      description: 'Official Beginner Math & Logic Reader lesson introducing White colour.'
    },
    {
      id: 'b-maths-mp4-7',
      title: 'Days of the Week',
      type: 'mp4',
      src: '/videos/beginner-maths-days-of-the-week.mp4',
      duration: '1:25',
      description: 'Official Beginner Math & Logic Reader video lesson on Days of the Week.'
    },
    {
      id: 'b-maths-mp4-8',
      title: 'Let Us Meet Number 2',
      type: 'mp4',
      src: '/videos/beginner-maths-meet-number-2.mp4',
      duration: '0:59',
      description: 'Official Beginner Math & Logic Reader video lesson for Number 2.'
    },
    {
      id: 'b-maths-mp4-9',
      title: 'Let Us Meet Number 5',
      type: 'mp4',
      src: '/videos/beginner-maths-meet-number-5.mp4',
      duration: '1:00',
      description: 'Official Beginner Math & Logic Reader video lesson for Number 5.'
    }
  ],
  'b-evs-reader': [
    {
      id: 'b-evs-vid-body',
      title: 'Parts of the Body — Social Science & Health Lesson',
      type: 'mp4',
      src: '/videos/beginner-evs-parts-of-the-body.mp4',
      duration: '2:16',
      description: 'Official Beginner Social Science & Health Reader video lesson on body parts.'
    },
    {
      id: 'b-evs-vid-plants',
      title: 'Parts of Plants — Social Science & Health Lesson',
      type: 'mp4',
      src: '/videos/beginner-evs-parts-of-plants.mp4',
      duration: '1:12',
      description: 'Official Beginner Social Science & Health Reader video lesson on parts of plants.'
    },
    {
      id: 'b-evs-vid-animals',
      title: 'Domestic Animals — Social Science & Health Lesson',
      type: 'mp4',
      src: '/videos/beginner-evs-domestic-animals.mp4',
      duration: '1:47',
      description: 'Official Beginner Social Science & Health Reader video lesson on domestic animals.'
    }
  ]
};

function zipBookMedia(id, { hasIndex = false } = {}) {
  const samplePages = [
    ...(hasIndex ? [`/books/${id}/index.jpg`] : []),
    `/books/${id}/sample-1.jpg`,
    `/books/${id}/sample-2.jpg`,
    `/books/${id}/sample-3.jpg`,
    `/books/${id}/sample-4.jpg`
  ];
  const videos = BEGINNER_BOOK_VIDEOS[id];
  return {
    coverImage: `/books/${id}/cover.jpg`,
    samplePages,
    previewImages: [],
    pdfPreview: `/pdfs/${id}-sample.pdf`,
    ...(videos ? { videos } : {})
  };
}

/**
 * Normalizes every book's digital media structure:
 * - coverImage: primary book cover image path
 * - samplePages: array of actual sample page image paths for this specific book
 * - previewImages: array of additional preview spread image paths for this specific book
 * - pdfPreview: sample PDF path (null when not yet uploaded)
 * - videos: array of { id, title, duration, type ('youtube'|'mp4'), youtubeId/url/src, description }
 */
function normalizeBookMedia(book) {
  const samplePages = Array.isArray(book.samplePages)
    ? book.samplePages
    : Array.isArray(book.gallery)
      ? book.gallery
      : [];
  const previewImages = Array.isArray(book.previewImages) ? book.previewImages : [];
  const videos =
    Array.isArray(book.videos) && book.videos.length > 0
      ? book.videos
      : DEFAULT_DEMO_VIDEOS;
  return {
    ...book,
    samplePages,
    previewImages,
    gallery: samplePages,
    pdfPreview: book.pdfPreview || null,
    videos
  };
}

export const facilitiesData = [
  {
    id: 'flash-cards',
    title: 'Flash Cards',
    icon: '🃏',
    shortDesc: 'Vibrant, durable visual flash cards for alphabets, phonics, numbers, animals, and interactive classroom drills.',
    topic: 'Facility Enquiry - Flash Cards'
  },
  {
    id: 'charts',
    title: 'Charts',
    icon: '🗺️',
    shortDesc: 'Colorful educational wall charts covering alphabets, numbers, shapes, fruits, animals, and good habits.',
    topic: 'Facility Enquiry - Educational Charts'
  },
  {
    id: 'notebooks',
    title: 'Notebooks',
    icon: '📓',
    shortDesc: 'Child-friendly four-line, square-grid, two-line, and drawing notebooks crafted for early learners.',
    topic: 'Facility Enquiry - Student Notebooks'
  },
  {
    id: 'school-diaries',
    title: 'School Diaries',
    icon: '📔',
    shortDesc: 'Custom-designed school diaries for daily homework tracking, attendance, circulars, and parent-teacher notes.',
    topic: 'Facility Enquiry - School Diaries'
  }
];

function createAavishkaraBooks(levelKey, levelLabel) {
  const reader = [
    {
      id: `aav-${levelKey}-english-reader`,
      title: `Aavishkara ${levelLabel} English Reader`,
      subject: 'English',
      type: 'Reader Book',
      shortDesc: `${levelLabel} literacy, phonics, vocabulary & joyful reading.`,
      coverImage: `/covers/aav-${levelKey}-english-r.svg`
    },
    {
      id: `aav-${levelKey}-maths-reader`,
      title: `Aavishkara ${levelLabel} Maths Reader`,
      subject: 'Maths',
      type: 'Reader Book',
      shortDesc: `${levelLabel} number concepts, counting & logical reasoning.`,
      coverImage: `/covers/aav-${levelKey}-maths-r.svg`
    },
    {
      id: `aav-${levelKey}-evs-reader`,
      title: `Aavishkara ${levelLabel} EVS Reader`,
      subject: 'EVS',
      type: 'Reader Book',
      shortDesc: `${levelLabel} environmental awareness, nature & everyday life.`,
      coverImage: `/covers/aav-${levelKey}-evs-r.svg`
    },
    {
      id: `aav-${levelKey}-kannada-reader`,
      title: `Aavishkara ${levelLabel} Kannada Reader (Optional)`,
      subject: 'Kannada',
      type: 'Reader Book (Optional)',
      shortDesc: `Optional Kannada language reader for ${levelLabel} learners.`,
      coverImage: `/covers/aav-${levelKey}-kannada-r.svg`
    },
    {
      id: `aav-${levelKey}-hindi-reader`,
      title: `Aavishkara ${levelLabel} Hindi Reader (Optional)`,
      subject: 'Hindi',
      type: 'Reader Book (Optional)',
      shortDesc: `Optional Hindi language reader for ${levelLabel} learners.`,
      coverImage: `/covers/aav-${levelKey}-hindi-r.svg`
    }
  ];

  const practice = [
    {
      id: `aav-${levelKey}-english-practice`,
      title: `Aavishkara ${levelLabel} English Practice`,
      subject: 'English',
      type: 'Practice Book',
      shortDesc: `Guided English writing, tracing & phonics exercises.`,
      coverImage: `/covers/aav-${levelKey}-english-p.svg`
    },
    {
      id: `aav-${levelKey}-maths-practice`,
      title: `Aavishkara ${levelLabel} Maths Practice`,
      subject: 'Maths',
      type: 'Practice Book',
      shortDesc: `Hands-on number writing, counting & activity sheets.`,
      coverImage: `/covers/aav-${levelKey}-maths-p.svg`
    },
    {
      id: `aav-${levelKey}-evs-practice`,
      title: `Aavishkara ${levelLabel} EVS Practice`,
      subject: 'EVS',
      type: 'Practice Book',
      shortDesc: `Engaging EVS colouring, matching & picture activities.`,
      coverImage: `/covers/aav-${levelKey}-evs-p.svg`
    },
    {
      id: `aav-${levelKey}-kannada-practice`,
      title: `Aavishkara ${levelLabel} Kannada Practice (Optional)`,
      subject: 'Kannada',
      type: 'Practice Book (Optional)',
      shortDesc: `Optional Kannada akshara tracing and word practice.`,
      coverImage: `/covers/aav-${levelKey}-kannada-p.svg`
    },
    {
      id: `aav-${levelKey}-hindi-practice`,
      title: `Aavishkara ${levelLabel} Hindi Practice (Optional)`,
      subject: 'Hindi',
      type: 'Practice Book (Optional)',
      shortDesc: `Optional Hindi varnamala tracing and writing workbook.`,
      coverImage: `/covers/aav-${levelKey}-hindi-p.svg`
    }
  ];

  return { reader, practice };
}

export const seriesData = {
  playgroup: {
    id: 'playgroup',
    route: '/play-group',
    title: 'Play Group Series',
    description: 'Gentle first steps into colours, rhymes, strokes and joyful discovery.',
    paragraph: 'Designed for toddlers taking their very first classroom steps, building early sensory recognition, listening skills, pre-writing strokes, and playful curiosity.',
    age: 'PLAY GROUP',
    icon: '🎨',
    theme: 'pink',
    brands: {
      holykids: {
        brandId: 'holykids',
        brandName: 'Holy Kids',
        logo: '/holykids-logo.png',
        tagline: 'Gift your children - secure future with quality education.',
        books: {
          reader: [
            { id: 'pg-english-reader', title: 'My First ABC & Phonics', subject: 'English', type: 'Reader Book', shortDesc: 'Playful introduction to A–Z letters, picture association & sounds.', coverImage: '/covers/hk-pg-english-r.svg' },
            { id: 'pg-maths-reader', title: 'Numbers & Shapes Fun', subject: 'Maths', type: 'Reader Book', shortDesc: 'Recognising numbers 1–10, shapes, big & small concepts.', coverImage: '/covers/hk-pg-maths-r.svg' },
            { id: 'pg-rhymes-reader', title: 'Rhymes & Picture Book', subject: 'Rhymes & Stories', type: 'Reader Book', shortDesc: 'Cheerful nursery rhymes and colourful everyday pictures.', coverImage: '/covers/hk-pg-rhymes-r.svg' },
            { id: 'pg-kannada-reader', title: 'Kannada Akshara Parichaya (Optional)', subject: 'Kannada', type: 'Reader Book (Optional)', shortDesc: 'Optional introductory Kannada picture alphabet book.', coverImage: '/covers/hk-pg-kannada-r.svg' },
            { id: 'pg-hindi-reader', title: 'Hindi Varnamala Fun (Optional)', subject: 'Hindi', type: 'Reader Book (Optional)', shortDesc: 'Optional introductory Hindi swar picture reader.', coverImage: '/covers/hk-pg-hindi-r.svg' }
          ],
          practice: [
            { id: 'pg-patterns-practice', title: 'Strokes & Pattern Tracing', subject: 'English', type: 'Practice Book', shortDesc: 'Standing, sleeping & slanting lines for pencil control.', coverImage: '/covers/hk-pg-patterns-p.svg' },
            { id: 'pg-numbers-practice', title: 'Number Tracing 1–10', subject: 'Maths', type: 'Practice Book', shortDesc: 'Guided dot-to-dot number tracing and counting activities.', coverImage: '/covers/hk-pg-numbers-p.svg' },
            { id: 'pg-colouring-practice', title: 'Fun Colouring & Activity', subject: 'Art & Motor Skills', type: 'Practice Book', shortDesc: 'Crayon scribbling, matching and fine-motor development.', coverImage: '/covers/hk-pg-colouring-p.svg' }
          ]
        }
      },
      aavishkara: {
        brandId: 'aavishkara',
        brandName: 'Aavishkara Global Education',
        logo: '/aavishkara-logo.png',
        tagline: 'A joyful start to learning',
        books: createAavishkaraBooks('pg', 'Play Group')
      }
    }
  },
  beginner: {
    id: 'beginner',
    route: '/beginner',
    title: 'Beginner Series',
    description: 'First letters, sounds, numbers and wonderful everyday discoveries.',
    paragraph: 'A playful introduction to the world of learning, helping children recognise their first letters and sounds, understand numbers, and explore familiar things around them.',
    age: 'PRE-KG',
    icon: 'A B C',
    theme: 'blue',
    brands: {
      holykids: {
        brandId: 'holykids',
        brandName: 'Holy Kids',
        logo: '/holykids-logo.png',
        tagline: 'Gift your children - secure future with quality education.',
        books: {
          reader: [
            {
              id: 'b-english-reader',
              title: 'Literacy & Phonics Reader Book',
              subject: 'English',
              type: 'Reader Book',
              shortDesc: 'Basic strokes, A–Z phonics, rhymes and picture stories.',
              ...zipBookMedia('b-english-reader', { hasIndex: true })
            },
            {
              id: 'b-maths-reader',
              title: 'Math & Logic Reader Book',
              subject: 'Maths',
              type: 'Reader Book',
              shortDesc: 'Colours, shapes, comparisons, days, months and numbers 1–30.',
              ...zipBookMedia('b-maths-reader', { hasIndex: true })
            },
            {
              id: 'b-evs-reader',
              title: 'Social Science & Health Reader Book',
              subject: 'EVS',
              type: 'Reader Book',
              shortDesc: 'About me, good manners, body parts, plants, animals & transport.',
              ...zipBookMedia('b-evs-reader', { hasIndex: true })
            },
            {
              id: 'b-kannada-reader',
              title: 'Kali Nali (Kannada - Optional)',
              subject: 'Kannada',
              type: 'Reader & Practice Book',
              shortDesc: 'Kannada swaragalu, vyanjanagalu, tracing, stories and rhymes.',
              ...zipBookMedia('b-kannada-reader', { hasIndex: true })
            },
            {
              id: 'b-hindi-reader',
              title: 'Hindi Akshar Reader (Optional)',
              subject: 'Hindi',
              type: 'Reader Book (Optional)',
              shortDesc: 'Optional beginner Hindi alphabet and picture reader.',
              coverImage: '/covers/hk-b-hindi-r.svg'
            }
          ],
          practice: [
            {
              id: 'b-english-practice',
              title: 'Literacy & Phonics Workbook',
              subject: 'English',
              type: 'Work Book',
              shortDesc: 'Guided line strokes, letter tracing Aa–Zz, colouring and dot-to-dot.',
              ...zipBookMedia('b-english-practice')
            },
            {
              id: 'b-maths-practice',
              title: 'Math & Logic Workbook',
              subject: 'Maths',
              type: 'Work Book',
              shortDesc: 'Colouring shapes, big & small, counting objects and number tracing.',
              ...zipBookMedia('b-maths-practice')
            },
            {
              id: 'b-evs-practice',
              title: 'Social Science & Health Workbook',
              subject: 'EVS',
              type: 'Work Book',
              shortDesc: 'Ticking good habits, matching body parts, festivals and animals.',
              ...zipBookMedia('b-evs-practice')
            },
            {
              id: 'b-hindi-practice',
              title: 'Hindi Akshar Practice (Optional)',
              subject: 'Hindi',
              type: 'Practice Book (Optional)',
              shortDesc: 'Optional Hindi tracing and writing practice.',
              coverImage: '/covers/hk-b-hindi-p.svg'
            }
          ]
        }
      },
      aavishkara: {
        brandId: 'aavishkara',
        brandName: 'Aavishkara Global Education',
        logo: '/aavishkara-logo.png',
        tagline: 'A joyful start to learning',
        books: createAavishkaraBooks('b', 'Beginner')
      }
    }
  },
  junior: {
    id: 'junior',
    route: '/junior',
    title: 'Junior Series',
    description: 'Build confidence with language, creative practice and joyful activities.',
    paragraph: 'A step forward into language development, creative expression and hands-on practice, helping children become more confident learners through engaging and enjoyable activities.',
    age: 'LKG',
    icon: '1 2 3',
    theme: 'green',
    brands: {
      holykids: {
        brandId: 'holykids',
        brandName: 'Holy Kids',
        logo: '/holykids-logo.png',
        tagline: 'Gift your children - secure future with quality education.',
        books: {
          reader: [
            {
              id: 'j-english-reader',
              title: 'Literacy & Phonics Reader Book',
              subject: 'English',
              type: 'Reader Book',
              shortDesc: 'Letters Aa–Zz, vowels, consonants, sight words, stories and rhymes.',
              ...zipBookMedia('j-english-reader', { hasIndex: true })
            },
            {
              id: 'j-maths-reader',
              title: 'Math & Logic Reader Book',
              subject: 'Maths',
              type: 'Reader Book',
              shortDesc: 'Colours, 2D shapes, comparisons, before/after/between & numbers 1–200.',
              ...zipBookMedia('j-maths-reader', { hasIndex: true })
            },
            {
              id: 'j-evs-reader',
              title: 'Social Science & Health Reader Book',
              subject: 'EVS',
              type: 'Reader Book',
              shortDesc: 'Myself, clean environment, plants, animals, festivals and Earth.',
              ...zipBookMedia('j-evs-reader', { hasIndex: true })
            },
            {
              id: 'j-kannada-reader',
              title: 'Kannada Pathya Pustaka (Optional)',
              subject: 'Kannada',
              type: 'Reader Book (Optional)',
              shortDesc: 'Kannada varnamala, two-letter words, nature topics, stories and rhymes.',
              ...zipBookMedia('j-kannada-reader', { hasIndex: true })
            },
            {
              id: 'j-hindi-reader',
              title: 'Hindi Text Book (Optional)',
              subject: 'Hindi',
              type: 'Reader & Practice Book',
              shortDesc: 'Hindi swar & vyanjan picture reading along with guided letter tracing.',
              ...zipBookMedia('j-hindi-reader')
            }
          ],
          practice: [
            {
              id: 'j-english-workbook',
              title: 'Literacy & Phonics Workbook',
              subject: 'English',
              type: 'Work Book',
              shortDesc: 'Strokes, capital/small matching, vowel checks and picture sentences.',
              ...zipBookMedia('j-english-workbook')
            },
            {
              id: 'j-english-practice',
              title: 'Literacy & Phonics Practice Book',
              subject: 'English',
              type: 'Practice Book',
              shortDesc: 'Four-line alphabet practice, beginning sounds and rhyming words.',
              ...zipBookMedia('j-english-practice')
            },
            {
              id: 'j-maths-workbook',
              title: 'Math & Logic Workbook',
              subject: 'Maths',
              type: 'Work Book',
              shortDesc: 'Shape activities, count & write, skip counting in 2s and number writing.',
              ...zipBookMedia('j-maths-workbook')
            },
            {
              id: 'j-maths-practice',
              title: 'Math & Logic Practice Book',
              subject: 'Maths',
              type: 'Practice Book',
              shortDesc: 'Number colouring, number names, backward counting and numerals 1–200.',
              ...zipBookMedia('j-maths-practice')
            },
            {
              id: 'j-evs-workbook',
              title: 'Social Science & Health Workbook',
              subject: 'EVS',
              type: 'Work Book',
              shortDesc: 'Family matching, animal foods, matching trees & fruits, and transport.',
              ...zipBookMedia('j-evs-workbook')
            },
            {
              id: 'j-evs-practice',
              title: 'Social Science & Health Practice Book',
              subject: 'EVS',
              type: 'Practice Book',
              shortDesc: 'Healthy food sorting, recycling match, vegetable mazes and word practice.',
              ...zipBookMedia('j-evs-practice')
            },
            {
              id: 'j-kannada-practice',
              title: 'Kannada Abhyasa Pustaka (Optional)',
              subject: 'Kannada',
              type: 'Practice Book (Optional)',
              shortDesc: 'Kannada strokes, alphabet writing practice and simple word exercises.',
              ...zipBookMedia('j-kannada-practice')
            }
          ]
        }
      },
      aavishkara: {
        brandId: 'aavishkara',
        brandName: 'Aavishkara Global Education',
        logo: '/aavishkara-logo.png',
        tagline: 'A joyful start to learning',
        books: createAavishkaraBooks('j', 'Junior')
      }
    }
  },
  senior: {
    id: 'senior',
    route: '/senior',
    title: 'Senior Series',
    description: 'Get ready for school with stronger skills and curious thinking.',
    paragraph: 'A focused learning journey that strengthens foundational skills, encourages independent thinking and prepares children with the confidence and curiosity they need for formal schooling.',
    age: 'UKG',
    icon: '✦',
    theme: 'orange',
    brands: {
      holykids: {
        brandId: 'holykids',
        brandName: 'Holy Kids',
        logo: '/holykids-logo.png',
        tagline: 'Gift your children - secure future with quality education.',
        books: {
          reader: [
            {
              id: 's-english-reader',
              title: 'Literacy & Phonics Reader Book',
              subject: 'English',
              type: 'Reader Book',
              shortDesc: 'Phonic word families, blends, nouns, pronouns, verbs, stories & rhymes.',
              ...zipBookMedia('s-english-reader', { hasIndex: true })
            },
            {
              id: 's-maths-reader',
              title: 'Math & Logic Reader Book',
              subject: 'Maths',
              type: 'Reader Book',
              shortDesc: '3D shapes, skip counting, bundling 10s, increasing order, addition & tables.',
              ...zipBookMedia('s-maths-reader', { hasIndex: true })
            },
            {
              id: 's-evs-reader',
              title: 'Social Science & Health Reader Book',
              subject: 'EVS',
              type: 'Reader Book',
              shortDesc: 'Human body, animal homes, fruits, India map, transport & solar system.',
              ...zipBookMedia('s-evs-reader', { hasIndex: true })
            },
            {
              id: 's-kannada-reader',
              title: 'Kannada Pathya Pustaka (Optional)',
              subject: 'Kannada',
              type: 'Reader Book (Optional)',
              shortDesc: 'Kannada kagunita, ottakshara words, short stories, poems & numbers.',
              ...zipBookMedia('s-kannada-reader', { hasIndex: true })
            },
            {
              id: 's-hindi-reader',
              title: 'Hindi Pathmala Reader (Optional)',
              subject: 'Hindi',
              type: 'Reader Book (Optional)',
              shortDesc: 'Optional Senior Hindi reading and matra stories.',
              coverImage: '/covers/hk-s-hindi-r.svg'
            }
          ],
          practice: [
            {
              id: 's-english-workbook',
              title: 'Literacy & Phonics Workbook',
              subject: 'English',
              type: 'Work Book',
              shortDesc: 'Alphabet recap, picture word writing, sound blends and sentence practice.',
              ...zipBookMedia('s-english-workbook')
            },
            {
              id: 's-english-practice',
              title: 'Literacy & Phonics Practice Book',
              subject: 'English',
              type: 'Practice Book',
              shortDesc: 'Sight words, pronouns (He/She/It), action verbs and opposite matching.',
              ...zipBookMedia('s-english-practice')
            },
            {
              id: 's-maths-practice',
              title: 'Math & Logic Workbook',
              subject: 'Maths',
              type: 'Work Book',
              shortDesc: 'Before/after/between, skip counting, > = < comparisons, money & subtraction.',
              ...zipBookMedia('s-maths-practice')
            },
            {
              id: 's-evs-workbook',
              title: 'Social Science & Health Workbook',
              subject: 'EVS',
              type: 'Work Book',
              shortDesc: 'About family, animal homes matching, fruits, transport & living things.',
              ...zipBookMedia('s-evs-workbook')
            },
            {
              id: 's-evs-practice',
              title: 'Social Science & Health Practice Book',
              subject: 'EVS',
              type: 'Practice Book',
              shortDesc: 'Safety habits, wild & domestic animals, transport, national symbols & weather.',
              ...zipBookMedia('s-evs-practice')
            },
            {
              id: 's-kannada-practice',
              title: 'Kannada Abhyasa Pustaka (Optional)',
              subject: 'Kannada',
              type: 'Practice Book (Optional)',
              shortDesc: 'Kannada varnamala, kagunita, word writing and picture fill-in exercises.',
              ...zipBookMedia('s-kannada-practice')
            },
            {
              id: 's-hindi-practice',
              title: 'Hindi Lekhan Practice (Optional)',
              subject: 'Hindi',
              type: 'Practice Book (Optional)',
              shortDesc: 'Optional Senior Hindi sentence writing practice.',
              coverImage: '/covers/hk-s-hindi-p.svg'
            }
          ]
        }
      },
      aavishkara: {
        brandId: 'aavishkara',
        brandName: 'Aavishkara Global Education',
        logo: '/aavishkara-logo.png',
        tagline: 'A joyful start to learning',
        books: createAavishkaraBooks('s', 'Senior')
      }
    }
  }
};

export const getBooksByBrand = (brandId) => {
  const levels = [];
  for (const seriesKey in seriesData) {
    const series = seriesData[seriesKey];
    const brandSection = series.brands[brandId];
    if (!brandSection) continue;
    const reader = brandSection.books.reader.map((book) =>
      normalizeBookMedia({
        ...book,
        seriesId: seriesKey,
        seriesName: series.title,
        seriesRoute: series.route,
        brandId: brandSection.brandId,
        brandName: brandSection.brandName
      })
    );
    const practice = brandSection.books.practice.map((book) =>
      normalizeBookMedia({
        ...book,
        seriesId: seriesKey,
        seriesName: series.title,
        seriesRoute: series.route,
        brandId: brandSection.brandId,
        brandName: brandSection.brandName
      })
    );
    levels.push({
      id: series.id,
      route: series.route,
      title: series.title,
      age: series.age,
      books: [...reader, ...practice],
      reader,
      practice
    });
  }
  return levels;
};

export const getBookById = (id) => {
  for (const seriesKey in seriesData) {
    const series = seriesData[seriesKey];
    for (const brandKey in series.brands) {
      const brandSection = series.brands[brandKey];
      const allBooks = [...brandSection.books.reader, ...brandSection.books.practice];
      for (const book of allBooks) {
        if (book.id === id) {
          return normalizeBookMedia({
            ...book,
            seriesId: seriesKey,
            seriesName: series.title,
            seriesRoute: series.route,
            brandId: brandSection.brandId,
            brandName: brandSection.brandName
          });
        }
      }
    }
  }
  return null;
};

export const searchBooks = (query) => {
  const q = (query || '').toLowerCase().trim();
  const results = [];
  if (!q) return results;

  for (const seriesKey in seriesData) {
    const series = seriesData[seriesKey];
    for (const brandKey in series.brands) {
      const brandSection = series.brands[brandKey];
      const allBooks = [...brandSection.books.reader, ...brandSection.books.practice];
      for (const book of allBooks) {
        const searchText = [
          book.title,
          book.shortDesc,
          book.subject,
          book.type,
          series.title,
          series.age,
          brandSection.brandName
        ].join(' ').toLowerCase();

        if (searchText.includes(q)) {
          results.push(
            normalizeBookMedia({
              ...book,
              seriesId: seriesKey,
              seriesName: series.title,
              seriesRoute: series.route,
              brandId: brandSection.brandId,
              brandName: brandSection.brandName
            })
          );
        }
      }
    }
  }

  results.sort((a, b) => a.title.localeCompare(b.title));
  return results;
};
