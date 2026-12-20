import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  ReferenceLine,
  ReferenceArea,
} from 'recharts';
import {
  BarChart3,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Coffee,
  MessageSquareHeart,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sun,
  Sunrise,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

const INTERACTIVE_SLOTS = [
  {
    id: 'morning_fasting',
    label: 'Morning (fasting)',
    time: '07:15',
    value: 96,
    target: '70–140 mg/dl',
    status: 'In range',
    note: 'Overnight baseline before food or coffee.',
    barPct: 28,
    zoneLeft: 15,
    zoneWidth: 35,
    icon: Sunrise,
    iconBg: 'bg-myhoney-soft text-[#8A6C00]',
  },
  {
    id: 'after_breakfast',
    label: 'After breakfast',
    time: '09:40',
    value: 148,
    target: '70–180 mg/dl',
    status: 'In range',
    note: 'Two-hour check after oats and fruit.',
    barPct: 54,
    zoneLeft: 15,
    zoneWidth: 55,
    icon: Coffee,
    iconBg: 'bg-mycarrot-soft text-[#A04906]',
  },
  {
    id: 'after_lunch',
    label: 'After lunch',
    time: '14:20',
    value: 162,
    target: '70–180 mg/dl',
    status: 'In range',
    note: 'Steady reading after a balanced afternoon meal.',
    barPct: 61,
    zoneLeft: 15,
    zoneWidth: 55,
    icon: Sun,
    iconBg: 'bg-mybrand-soft text-mybrand-shade',
  },
  {
    id: 'after_dinner',
    label: 'After dinner',
    time: '21:10',
    value: 129,
    target: '70–180 mg/dl',
    status: 'In range',
    note: 'Back near baseline before evening rest.',
    barPct: 44.5,
    zoneLeft: 15,
    zoneWidth: 55,
    icon: Moon,
    iconBg: 'bg-mybolus-soft text-[#146D77]',
  },
];

const FEATURE_CARDS = [
  {
    icon: CalendarCheck2,
    cardBg: 'bg-mybrand-soft border-mybrand-tint',
    iconBg: 'bg-white text-mybrand-shade',
    title: 'Four checks a day',
    body: 'Track Morning fasting, After breakfast, After lunch, and After dinner with duplicate protection built right in.',
    pill: 'Max 4 / day',
    textColor: 'text-mybrand-ink',
  },
  {
    icon: Target,
    cardBg: 'bg-mybolus-soft border-[#CBECEF]',
    iconBg: 'bg-white text-[#146D77]',
    title: 'Color-coded ranges',
    body: 'Instant green, orange, yellow, and red feedback based on fasting (70–140) and post-meal (70–180) targets.',
    pill: 'Live preview',
    textColor: 'text-[#0A383D]',
  },
  {
    icon: BarChart3,
    cardBg: 'bg-myhoney-soft border-[#F2E09C]',
    iconBg: 'bg-white text-[#8A6C00]',
    title: 'Three report windows',
    body: 'Review Daily summaries, Month-to-date progress, and your complete previous calendar month in one glance.',
    pill: '1-decimal avg',
    textColor: 'text-[#4D3D00]',
  },
  {
    icon: TrendingUp,
    cardBg: 'bg-mybasal-soft border-[#C6E8E2]',
    iconBg: 'bg-white text-[#0A5952]',
    title: 'Trend & HbA1c estimate',
    body: 'Interactive Area and Line charts plus Time in Range and estimated HbA1c computed automatically from your logs.',
    pill: 'Interactive',
    textColor: 'text-[#0A383D]',
  },
  {
    icon: ShieldCheck,
    cardBg: 'bg-mycarrot-soft border-[#F8D0AA]',
    iconBg: 'bg-white text-[#A04906]',
    title: 'Private & verified',
    body: 'Strict bcrypt hashing, JWT auth, PostgreSQL unique constraints, and complete per-user data isolation.',
    pill: 'PostgreSQL',
    textColor: 'text-[#592702]',
  },
];

const TARGET_BANDS = [
  {
    label: 'In target (fasting)',
    range: '70–140 mg/dl',
    note: 'Morning before meals',
    bg: 'bg-mybrand-soft border-mybrand-tint',
    badge: 'bg-mybrand text-mybrand-ink',
    text: 'text-mybrand-ink',
  },
  {
    label: 'In target (post-meal)',
    range: '70–180 mg/dl',
    note: 'After breakfast, lunch & dinner',
    bg: 'bg-mybrand-soft border-mybrand-tint',
    badge: 'bg-mybrand text-mybrand-ink',
    text: 'text-mybrand-ink',
  },
  {
    label: 'Above target (fasting)',
    range: '141–180 mg/dl',
    note: 'Acceptable, keep an eye on it',
    bg: 'bg-mycarrot-soft border-[#F8D0AA]',
    badge: 'bg-mycarrot text-white',
    text: 'text-[#592702]',
  },
  {
    label: 'Low / High alert',
    range: '< 70 / > 180',
    note: 'Outside target bounds',
    bg: 'bg-myhypo-soft border-[#F7BDBA]',
    badge: 'bg-myhypo text-white',
    text: 'text-[#6A1D18]',
  },
];

const USER_STORIES = [
  {
    name: 'Priya Nair',
    role: 'Newly diagnosed',
    image: '/images/character-yellow.jpg',
    bgTint: 'bg-myhoney-soft',
    quote:
      'Logging four simple meal checks instead of a messy notebook made my mornings way less stressful. Every target range is easy to understand at a glance.',
  },
  {
    name: 'Arjun Verma',
    role: 'Daily tracker',
    image: '/images/character-green.jpg',
    bgTint: 'bg-mybrand-soft',
    quote:
      'The month-to-date average and trend chart actually show me how my routine is going. I walk into checkups with clean numbers every time.',
  },
  {
    name: 'Kavita Joshi',
    role: 'Long-time user',
    image: '/images/character-orange.jpg',
    bgTint: 'bg-mycarrot-soft',
    quote:
      'Clean, fast, and built with real care. Catching duplicate slots and keeping every day organized saves me so much frustration.',
  },
];

const PHONE_TREND_DATA = [
  { x: 1, y: 108 },
  { x: 2, y: 176 },
  { x: 3, y: 124 },
  { x: 4, y: 162 },
  { x: 5, y: 94 },
  { x: 6, y: 138 },
  { x: 7, y: 112 },
];

export function HomePage({ onNavigateAuth }) {
  const [activeSlotId, setActiveSlotId] = useState(INTERACTIVE_SLOTS[0].id);
  const [aboutOpen, setAboutOpen] = useState(false);
  const activeSlot = INTERACTIVE_SLOTS.find((s) => s.id === activeSlotId) || INTERACTIVE_SLOTS[0];
  const ActiveIcon = activeSlot.icon;

  const autoplay = useRef(
    Autoplay({ delay: 4000, stopOnInteraction: false, stopOnMouseEnter: true })
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', slidesToScroll: 1 },
    [autoplay.current]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState([]);
  const [isPlaying, setIsPlaying] = useState(true);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', () => {
      setScrollSnaps(emblaApi.scrollSnapList());
      onSelect();
    });
  }, [emblaApi, onSelect]);

  function toggleAutoplay() {
    const auto = autoplay.current;
    if (!auto) return;
    if (isPlaying) {
      auto.stop();
      setIsPlaying(false);
    } else {
      auto.play();
      setIsPlaying(true);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-2.5">
            <BrandMark className="w-8 h-8" />
            <span className="text-[20px] font-extrabold tracking-tight text-mybrand-ink">
              Sweety
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-bold text-[#4A5565]">
            <a href="#features" className="hover:text-mybrand-ink transition-colors">
              Features
            </a>
            <a href="#sample-day" className="hover:text-mybrand-ink transition-colors">
              Daily log
            </a>
            <a href="#ranges" className="hover:text-mybrand-ink transition-colors">
              Ranges
            </a>
            <a href="#about" className="hover:text-mybrand-ink transition-colors">
              About
            </a>
            <a href="#stories" className="hover:text-mybrand-ink transition-colors">
              Stories
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="px-4 py-2 rounded-full border border-hairline bg-white text-xs sm:text-sm font-bold text-ink hover:bg-[#F3F4F6] transition-colors"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onNavigateAuth('register')}
              className="btn-mysugr px-5 py-2 text-xs sm:text-sm"
            >
              Get started
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="bg-mybrand-soft/65 border-b border-mybrand-tint">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-14 items-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.025em] text-mybrand-ink leading-[1.08]">
                  Make glucose tracking feel simple every day.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#4A5565] font-body leading-relaxed max-w-xl">
                  Log your four daily meal readings in seconds, see clear color-coded status feedback, and keep Daily, Month-to-Date, and Monthly reports ready whenever you need them.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('register')}
                    className="btn-mysugr h-12 px-7 text-sm shadow-card"
                  >
                    Create free account
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateAuth('login')}
                    className="h-12 px-6 rounded-full bg-white border border-hairline text-sm font-bold text-ink hover:bg-[#F3F4F6] transition-colors shadow-xs"
                  >
                    Sign in
                  </button>
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <div className="flex -space-x-2.5">
                    <img
                      src="/images/character-yellow.jpg"
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-xs"
                    />
                    <img
                      src="/images/character-green.jpg"
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-xs"
                    />
                    <img
                      src="/images/character-orange.jpg"
                      alt=""
                      className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-xs"
                    />
                  </div>
                  <p className="text-xs text-[#4A5565] font-body">
                    Try demo account{' '}
                    <button
                      type="button"
                      onClick={() => onNavigateAuth('login')}
                      className="font-bold text-mybrand-shade underline underline-offset-4 hover:text-mybrand-ink"
                    >
                      demo@sweety.app
                    </button>{' '}
                    with 2 months of seeded data.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div className="rounded-3xl overflow-hidden border-2 border-white shadow-lift aspect-[4/3] bg-white">
                  <img
                    src="/images/hero-morning.jpg"
                    alt="Morning tea, open journal, pen, and sleek glucose meter on a warm oak table"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-5 sm:right-5 bg-white border border-hairline rounded-2xl px-4 py-3.5 shadow-lift flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-mybrand-soft text-mybrand-shade flex items-center justify-center shrink-0">
                      <Sunrise className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-bold text-muted">Morning (fasting)</div>
                      <div className="text-xl font-extrabold text-ink tabular-nums-mono leading-tight">
                        96 <span className="text-xs font-medium text-muted">mg/dl</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-mybrand-soft border border-mybrand-tint text-mybrand-shade text-xs font-extrabold">
                    In range
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-8 pt-20 pb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-mybrand-shade">
                Features
              </span>
              <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-mybrand-ink">
                Built to keep you in control
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={isPlaying ? 'Pause carousel' : 'Play carousel'}
                onClick={toggleAutoplay}
                className="w-10 h-10 rounded-full border border-hairline bg-white text-muted hover:text-mybrand-ink hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                aria-label="Previous feature"
                onClick={() => emblaApi?.scrollPrev()}
                className="w-10 h-10 rounded-full border border-hairline bg-white text-mybrand-ink hover:bg-mybrand hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next feature"
                onClick={() => emblaApi?.scrollNext()}
                className="w-10 h-10 rounded-full border border-hairline bg-white text-mybrand-ink hover:bg-mybrand hover:border-mybrand flex items-center justify-center transition-colors shadow-xs"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="overflow-hidden -mx-2 px-2 py-2" ref={emblaRef}>
            <div className="flex -ml-4">
              {FEATURE_CARDS.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="pl-4 flex-[0_0_88%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0"
                  >
                    <div className={`rounded-3xl border p-6 h-full flex flex-col justify-between journal-card-interactive ${feat.cardBg}`}>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs ${feat.iconBg}`}>
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="px-3 py-1 rounded-full bg-white text-[11px] font-bold text-ink shadow-xs">
                            {feat.pill}
                          </span>
                        </div>
                        <h3 className={`mt-5 text-lg font-extrabold tracking-tight ${feat.textColor}`}>
                          {feat.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#364153] font-body leading-relaxed">
                          {feat.body}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {scrollSnaps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === selectedIndex ? 'w-7 bg-mybrand' : 'w-2 bg-hairline-strong hover:bg-mybrand/60'
                }`}
              />
            ))}
          </div>
        </section>

        <section id="sample-day" className="bg-[#FAFAFA] border-y border-hairline">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
            <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 items-center">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-mybrand-shade">
                  Interactive preview
                </span>
                <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold tracking-tight text-mybrand-ink leading-tight">
                  One clear rhythm across your whole day.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#4A5565] font-body leading-relaxed max-w-md">
                  Click any slot to see how Sweety tracks target zones and displays instant feedback.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {INTERACTIVE_SLOTS.map((slot) => {
                    const Icon = slot.icon;
                    const active = slot.id === activeSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setActiveSlotId(slot.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                          active
                            ? 'bg-mybrand-soft border-mybrand shadow-xs'
                            : 'bg-white border-hairline hover:border-mybrand-tint'
                        }`}
                      >
                        <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${slot.iconBg}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-ink truncate">{slot.label}</div>
                          <div className="text-[11px] text-muted tabular-nums-mono">{slot.value} mg/dl</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-hairline rounded-3xl p-6 sm:p-8 shadow-card">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-hairline">
                  <div className="flex items-center gap-3">
                    <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${activeSlot.iconBg}`}>
                      <ActiveIcon className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-xs font-bold text-muted tabular-nums-mono">
                        Sample · {activeSlot.time}
                      </div>
                      <h3 className="text-base font-extrabold text-ink">{activeSlot.label}</h3>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-mybrand-soft border border-mybrand-tint text-mybrand-shade text-xs font-extrabold">
                    {activeSlot.status}
                  </span>
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                  <motion.span
                    key={activeSlot.value}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="text-5xl font-extrabold tracking-tight text-mybrand-ink tabular-nums-mono"
                  >
                    {activeSlot.value}
                  </motion.span>
                  <span className="text-sm font-medium text-muted">mg/dl</span>
                </div>

                <p className="mt-2 text-sm text-[#4A5565] font-body">{activeSlot.note}</p>

                <div className="mt-7">
                  <div className="flex items-center justify-between text-xs font-bold text-muted mb-2">
                    <span>Target range</span>
                    <span className="tabular-nums-mono text-mybrand-shade">{activeSlot.target}</span>
                  </div>
                  <div className="relative h-3 rounded-full bg-[#F1F1F1]">
                    <motion.div
                      className="absolute top-0 bottom-0 rounded-full bg-mybrand-tint"
                      animate={{
                        left: `${activeSlot.zoneLeft}%`,
                        width: `${activeSlot.zoneWidth}%`,
                      }}
                      transition={{ duration: 0.35 }}
                    />
                    <motion.span
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-mybrand border-2 border-white shadow-sm"
                      animate={{ left: `${activeSlot.barPct}%` }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  </div>
                  <div className="mt-2 flex justify-between text-[11px] text-muted tabular-nums-mono">
                    <span>40</span>
                    <span>70</span>
                    <span>140</span>
                    <span>180</span>
                    <span>240+</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="ranges" className="max-w-7xl mx-auto px-4 sm:px-8 py-16">
          <div className="mb-7">
            <span className="text-xs font-extrabold uppercase tracking-wider text-mybrand-shade">
              Status colors
            </span>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-mybrand-ink">
              Understand every number at a glance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TARGET_BANDS.map((band) => (
              <div key={band.label} className={`rounded-3xl border p-5 ${band.bg}`}>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${band.badge}`}>
                  {band.label}
                </span>
                <div className={`mt-4 text-2xl font-extrabold tabular-nums-mono ${band.text}`}>
                  {band.range}
                </div>
                <p className="mt-1 text-xs text-[#4A5565] font-body">{band.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] gap-12 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative aspect-square max-w-[440px] w-full mx-auto rounded-[52px] overflow-hidden shadow-lift border border-hairline bg-[#D6DFC8]"
              >
                <img
                  src="/images/hero-morning.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-[3px] opacity-85"
                />
                <div className="absolute inset-0 bg-[#96A984]/25" />

                <div className="relative h-full w-full flex items-center justify-center p-6">
                  <motion.div
                    whileHover={{ rotate: 0, scale: 1.02 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="w-[238px] sm:w-[252px] rounded-[34px] bg-[#14171A] p-[7px] shadow-2xl -rotate-[8deg]"
                  >
                    <div className="rounded-[28px] bg-white overflow-hidden">
                      <div className="pt-2 pb-1 flex justify-center">
                        <span className="w-16 h-3.5 rounded-full bg-[#14171A]" />
                      </div>

                      <div className="px-3.5 pt-1 pb-2 flex items-center justify-between text-[11px] font-bold text-mybrand-ink">
                        <span className="flex items-center gap-1">
                          <BrandMark className="w-4 h-4" />
                          Sweety
                        </span>
                        <span className="text-muted text-[10px] tabular-nums-mono">Today</span>
                      </div>

                      <div className="h-[88px] px-2 bg-[#FAFAFA] border-y border-hairline">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={PHONE_TREND_DATA} margin={{ top: 10, right: 8, left: 8, bottom: 8 }}>
                            <ReferenceArea y1={70} y2={140} fill="#EEF5DF" fillOpacity={0.95} />
                            <ReferenceLine y={140} stroke="#8EB927" strokeDasharray="3 3" />
                            <Line
                              type="monotone"
                              dataKey="y"
                              stroke="#72941F"
                              strokeWidth={2}
                              dot={{ r: 2.8, fill: '#8EB927', stroke: '#FFFFFF', strokeWidth: 1.2 }}
                              isAnimationActive={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="px-3.5 py-2.5 flex items-center justify-between border-b border-hairline text-[11px]">
                        <span className="text-muted font-medium">Estimated HbA1c</span>
                        <span className="font-extrabold text-mybrand-ink tabular-nums-mono">6.1%</span>
                      </div>

                      <div className="px-3 pt-3 pb-1 text-center">
                        <div className="text-[10px] font-bold text-mybrand-shade uppercase tracking-wider">
                          Today
                        </div>
                        <div className="mt-2.5 flex items-center justify-around gap-1">
                          <div className="w-12 h-12 rounded-full bg-mybrand text-mybrand-ink flex flex-col items-center justify-center shadow-xs">
                            <span className="text-xs font-extrabold leading-none tabular-nums-mono">123</span>
                            <span className="text-[8px] font-bold opacity-80">Avg</span>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-myhypo text-white flex flex-col items-center justify-center shadow-xs">
                            <span className="text-xs font-extrabold leading-none tabular-nums-mono">±38</span>
                            <span className="text-[8px] font-bold opacity-90">Range</span>
                          </div>
                          <div className="w-12 h-12 rounded-full bg-myhoney text-white flex flex-col items-center justify-center shadow-xs">
                            <span className="text-xs font-extrabold leading-none tabular-nums-mono">1/2</span>
                            <span className="text-[8px] font-bold opacity-90">Alerts</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-3 py-3 grid grid-cols-4 gap-1.5 text-center">
                        <div className="rounded-lg bg-myhoney-soft py-1.5">
                          <div className="text-[9px] font-extrabold text-[#4D3D00] tabular-nums-mono">96</div>
                          <div className="text-[7px] text-[#6B5400]">Fast</div>
                        </div>
                        <div className="rounded-lg bg-mybolus-soft py-1.5">
                          <div className="text-[9px] font-extrabold text-[#0A383D] tabular-nums-mono">148</div>
                          <div className="text-[7px] text-[#146D77]">Bkfst</div>
                        </div>
                        <div className="rounded-lg bg-mybrand-soft py-1.5">
                          <div className="text-[9px] font-extrabold text-mybrand-ink tabular-nums-mono">132</div>
                          <div className="text-[7px] text-mybrand-shade">Lunch</div>
                        </div>
                        <div className="rounded-lg bg-mycarrot-soft py-1.5">
                          <div className="text-[9px] font-extrabold text-[#592702] tabular-nums-mono">118</div>
                          <div className="text-[7px] text-[#A04906]">Dinner</div>
                        </div>
                      </div>

                      <div className="py-2 border-t border-hairline flex justify-center">
                        <span className="w-20 h-1 rounded-full bg-[#D1D5DC]" />
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-lg"
              >
                <p className="text-sm font-extrabold text-mybrand-dark">
                  Even better together
                </p>
                <h2 className="mt-1.5 text-3xl sm:text-[40px] font-extrabold tracking-tight text-mybrand-ink leading-[1.12]">
                  Sweety and your daily routine
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-[#364153] font-body">
                  Sweety is designed to take the stress out of logging blood glucose readings every day. With four structured meal slots, instant target feedback, and Daily, Month-to-Date, and Monthly reports backed by private PostgreSQL storage, your numbers stay clear and ready for every clinic checkup.
                </p>

                <button
                  type="button"
                  onClick={() => setAboutOpen(true)}
                  className="mt-7 h-11 px-7 rounded-full bg-mybrand-dark hover:bg-mybrand-shade text-white text-sm font-bold transition-colors shadow-xs"
                >
                  About us
                </button>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="stories" className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-mybrand-ink">
              What do our users say?
            </h2>
            <p className="mt-2 text-sm text-[#4A5565] font-body">
              Sample stories from everyday routines built around simple, consistent logging.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {USER_STORIES.map((story, idx) => (
              <motion.article
                key={story.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.38, delay: idx * 0.08 }}
                className="bg-white border border-hairline rounded-[28px] shadow-card journal-card-interactive overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className={`aspect-square w-full overflow-hidden rounded-b-[28px] ${story.bgTint}`}>
                    <img
                      src={story.image}
                      alt={`${story.name} illustrated character`}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <blockquote className="px-7 pt-7 pb-4 text-center text-[15px] leading-relaxed text-[#2B380C]/90 font-body">
                    “{story.quote}”
                  </blockquote>
                </div>

                <div className="pb-7 pt-2 flex flex-col items-center gap-1.5">
                  <span className="text-xs font-extrabold text-mybrand-ink">
                    {story.name}
                  </span>
                  <span className="text-[11px] text-muted">{story.role}</span>
                  <span className="mt-1 inline-flex items-center justify-center w-7 h-7 rounded-full bg-mybrand-soft text-mybrand-shade">
                    <MessageSquareHeart className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-16">
          <div className="rounded-3xl bg-mybrand px-7 py-9 sm:px-12 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-card">
            <div className="flex items-center gap-5">
              <div className="hidden sm:block w-20 h-20 rounded-2xl overflow-hidden border-2 border-white shadow-card shrink-0 bg-mycarrot-soft">
                <img
                  src="/images/character-orange.jpg"
                  alt="Smiling character holding a glucose meter"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-mybrand-ink">
                  Ready to log your next reading?
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-mybrand-ink/80 font-body max-w-lg">
                  Sign up in seconds or explore the seeded demo account (<span className="font-bold">demo@sweety.app</span>).
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateAuth('login')}
                className="h-11 px-6 rounded-full bg-white text-mybrand-ink text-sm font-bold hover:bg-mybrand-soft transition-colors"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => onNavigateAuth('register')}
                className="h-11 px-6 rounded-full bg-mybrand-ink text-white text-sm font-bold hover:bg-[#1f2908] transition-colors"
              >
                Create account
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted font-body">
          <div className="flex items-center gap-2">
            <BrandMark className="w-5 h-5" />
            <span className="font-extrabold text-mybrand-ink">Sweety</span>
            <span>· Simplifying daily glucose tracking</span>
          </div>
          <div>For personal tracking only. Always consult your healthcare provider.</div>
        </div>
      </footer>

      <AnimatePresence>
        {aboutOpen && (
          <motion.div
            key="about-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-sweety-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setAboutOpen(false);
            }}
          >
            <motion.div
              key="about-panel"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="w-full max-w-lg bg-white border border-hairline rounded-3xl shadow-lift overflow-hidden"
            >
              <div className="px-6 py-5 bg-mybrand-soft border-b border-mybrand-tint flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandMark className="w-7 h-7" />
                  <h2 id="about-sweety-title" className="text-base font-extrabold text-mybrand-ink">
                    About Sweety
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAboutOpen(false)}
                  aria-label="Close about dialog"
                  className="p-1.5 rounded-full text-mybrand-ink/70 hover:text-mybrand-ink hover:bg-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-sm text-[#364153] font-body leading-relaxed">
                <p>
                  Sweety keeps everyday diabetes tracking calm, accurate, and easy to revisit. Instead of cluttered spreadsheets or scattered notes, every day is organized around four consistent meal checks.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-2xl bg-mybrand-soft border border-mybrand-tint">
                    <div className="text-xs font-extrabold text-mybrand-ink">Strict validation</div>
                    <p className="text-[11px] text-mybrand-ink/75 mt-1">
                      Whole numbers 40–600 mg/dl, no future dates, max 4 readings per day.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-mybolus-soft border border-[#CBECEF]">
                    <div className="text-xs font-extrabold text-[#0A383D]">Private by design</div>
                    <p className="text-[11px] text-[#146D77] mt-1">
                      bcrypt password hashing, JWT sessions, and strict per-user isolation in PostgreSQL.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-hairline bg-[#FAFAFA] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setAboutOpen(false)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-muted hover:text-ink"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAboutOpen(false);
                    onNavigateAuth('register');
                  }}
                  className="btn-mysugr px-5 py-2 text-xs"
                >
                  Create account
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
