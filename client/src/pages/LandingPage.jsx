import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import {
  Sprout,
  Calculator,
  FlaskConical,
  ScanLine,
  Store,
  Tractor,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Wheat,
  MapPin,
  CheckCircle2,
  ChevronDown,
  Lock,
  Sparkles,
  AlertCircle,
  TrendingDown,
  Users,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { LanguageSwitcher } from '../components/ui/UiKit';

/* ── Scroll-reveal hook ────────────────────────── */
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, visible];
}

/* ── Count-up number hook ──────────────────────── */
function CountUp({ target, suffix = '', active }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const duration = 900;
    const stepTime = 20;
    const steps = duration / stepTime;
    const inc = target / steps;
    const timer = setInterval(() => {
      start += inc;
      if (start >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(Math.round(start));
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [active, target]);

  return (
    <span className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

const MARQUEE_ITEMS = [
  'Wheat (Kanak)',
  'Basmati Paddy',
  'Maize (Makki)',
  'Mustard (Sarson)',
  'Cotton (Narma)',
  'Chickpea (Chana)',
  'Sugarcane',
  'Potato & Tomato',
  'Ludhiana Mandi',
  'Karnal Grain Hub',
  'ICAR Soil Norms',
  'MSP Referenced',
];

const PAIN_CARDS = [
  {
    icon: AlertCircle,
    title: 'Mismatched Crop Selection',
    desc: 'Planting water-heavy or pH-incompatible crops without checking plot suitability leads to lower yields and wasted season effort.',
  },
  {
    icon: TrendingDown,
    title: 'Guesswork Fertilizer Spend',
    desc: 'Applying urea or DAP without N/P/K gap analysis increases input costs and degrades long-term soil health.',
  },
  {
    icon: Users,
    title: 'Opaque Middleman Margins',
    desc: 'Without direct buyer visibility and transparent order tracking, smallholders lose bargaining power at harvest.',
  },
];

const BENTO_FEATURES = [
  {
    icon: Sprout,
    title: 'Crop Recommendation',
    desc: 'Match season, soil type, pH, water & budget with clear suitability reasons and cautions.',
    img: '/images/crop-plan.jpg',
    tag: 'Agronomy',
  },
  {
    icon: FlaskConical,
    title: 'Soil & Fertilizer Advisor',
    desc: 'ICAR-referenced N/P/K & pH gap analysis with cautious, non-prescriptive safety guidance.',
    img: '/images/soil-advisor.jpg',
    tag: 'Soil Health',
  },
  {
    icon: ScanLine,
    title: 'AI Leaf Disease Screening',
    desc: 'Upload a crop leaf photo for early visual screening, confidence bands & KVK next steps.',
    img: '/images/disease-leaf.jpg',
    tag: 'Plant Care',
  },
  {
    icon: Store,
    title: 'Direct Farmer Marketplace',
    desc: 'List produce directly, receive verified buyer offers, and track order states transparently.',
    img: '/images/marketplace-mandi.jpg',
    tag: 'Direct Trade',
  },
  {
    icon: Tractor,
    title: 'Equipment Rental Network',
    desc: 'Discover nearby tractors, harvesters & implements with date-conflict prevention.',
    img: '/images/tractor-field.jpg',
    tag: 'Machinery',
  },
  {
    icon: Calculator,
    title: 'Farm Profit Optimizer',
    desc: 'Compare crop combinations under your real land, budget, and irrigation constraints.',
    img: '/images/hero-wheat.jpg',
    tag: 'Planning',
  },
];

const HOW_STEPS = [
  { num: '01', title: 'Add Your Farm Plots', desc: 'Save acreage, soil type, irrigation source, and optional pH once.' },
  { num: '02', title: 'Plan Crops & Soil', desc: 'Run explainable crop suitability, profit optimization, and N/P/K checks.' },
  { num: '03', title: 'Protect & Rent', desc: 'Screen leaf symptoms early and book tractors without date clashes.' },
  { num: '04', title: 'Sell Directly', desc: 'Publish harvest listings and manage buyer enquiries in one place.' },
];

const DEMO_ACCOUNTS = [
  {
    role: 'farmer',
    title: 'Farmer Account',
    name: 'Harpreet Singh Gill',
    region: 'Punjab • 2 Plots',
    email: 'farmer@agrisaathi.in',
    avatar: '/images/crop-plan.jpg',
    dark: true,
  },
  {
    role: 'buyer',
    title: 'Buyer / Mandi',
    name: 'Ananya Traders',
    region: 'Haryana • Grain Buyer',
    email: 'buyer@agrisaathi.in',
    avatar: '/images/marketplace-mandi.jpg',
    dark: false,
  },
  {
    role: 'equipment_owner',
    title: 'Equipment Owner',
    name: 'Balwinder Agro Rentals',
    region: 'Punjab • 3 Machines',
    email: 'owner@agrisaathi.in',
    avatar: '/images/tractor-field.jpg',
    dark: false,
  },
  {
    role: 'admin',
    title: 'Platform Admin',
    name: 'Dr. Kavita Sharma',
    region: 'Moderation & Catalog',
    email: 'admin@agrisaathi.in',
    avatar: '/images/soil-advisor.jpg',
    dark: true,
  },
];

const TESTIMONIALS = [
  {
    name: 'Sukhwinder Singh',
    place: 'Ludhiana, Punjab • Wheat & Paddy',
    quote: 'Seeing the water and cost breakdown side-by-side before sowing helped me switch 2 acres to pulses safely.',
    img: '/images/crop-plan.jpg',
  },
  {
    name: 'Meena Devi',
    place: 'Karnal, Haryana • Vegetables',
    quote: 'Direct buyer enquiries on my tomato harvest meant zero guesswork on quantity and pickup dates.',
    img: '/images/marketplace-mandi.jpg',
  },
  {
    name: 'Baljinder Gill',
    place: 'Patiala, Punjab • Custom Hiring',
    quote: 'Date-conflict checks keep our tractor and laser-leveller calendar clean during peak sowing weeks.',
    img: '/images/tractor-field.jpg',
  },
];

const FAQS = [
  {
    q: 'Does AgriSaathi fabricate live weather or live mandi prices?',
    a: 'No. AgriSaathi explicitly avoids inventing live weather or live mandi feeds. Every yield, MSP, and nutrient reference cites its static source and date, and tells you clearly when an external feed is not connected.',
  },
  {
    q: 'Are pesticide dosages prescribed automatically?',
    a: 'Never. The AI Disease Screening module provides cautious visual screening with confidence scores and always advises consulting your nearest Krishi Vigyan Kendra (KVK) or agronomist before chemical application.',
  },
  {
    q: 'Which languages are supported?',
    a: 'You can switch seamlessly between English, हिन्दी (Hindi), and ਪੰਜਾਬੀ (Punjabi) at any time from the top navigation bar.',
  },
  {
    q: 'Can I explore the platform without creating an account first?',
    a: 'Yes! Use the 1-Click Role Explorer below to sign in instantly as a Farmer, Buyer, Equipment Owner, or Admin with seeded demo data.',
  },
];

export default function LandingPage() {
  const { user, login } = useAuth();
  const { t } = useLanguage();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [busyRole, setBusyRole] = useState(null);
  const [showDemoCreds, setShowDemoCreds] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const [probRef, probVis] = useReveal();
  const [bentoRef, bentoVis] = useReveal();
  const [spotRef, spotVis] = useReveal();
  const [howRef, howVis] = useReveal();
  const [impactRef, impactVis] = useReveal();
  const [testRef, testVis] = useReveal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleDemoLogin = async (acct) => {
    setBusyRole(acct.role);
    try {
      await login(acct.email, 'Demo@1234');
      addToast(`Signed in as ${acct.name} (${acct.title})`);
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message || 'Demo login failed', 'error');
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F2E7] text-[#15261D] pb-20 md:pb-0">
      {/* 1. Sticky Header (transparent over hero -> blurred cream on scroll) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#F7F2E7]/92 backdrop-blur-md border-b border-[#E5DEC9] shadow-sm'
            : 'bg-gradient-to-b from-[#0A2419]/75 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-2xl bg-[#E9A93B] text-[#123D2B] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Wheat className="h-5.5 w-5.5" />
            </div>
            <div>
              <span
                className={`font-display text-xl font-bold tracking-tight transition-colors ${
                  scrolled ? 'text-[#123D2B]' : 'text-white'
                }`}
              >
                {t.brand}
              </span>
              <span
                className={`hidden sm:block text-[11px] transition-colors ${
                  scrolled ? 'text-[#546B5C]' : 'text-emerald-100/80'
                }`}
              >
                {t.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop nav links */}
          <nav
            className={`hidden lg:flex items-center gap-6 text-sm font-semibold ${
              scrolled ? 'text-[#123D2B]' : 'text-white/90'
            }`}
          >
            <a href="#features" className="hover:text-[#E9A93B] transition">Farmers</a>
            <a href="#spotlights" className="hover:text-[#E9A93B] transition">Buyers</a>
            <a href="#features" className="hover:text-[#E9A93B] transition">Equipment</a>
            <a href="#insights" className="hover:text-[#E9A93B] transition">Insights</a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <LanguageSwitcher compact />
            {user ? (
              <Link to="/dashboard" className="btn-amber px-5 py-2.5">
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                    scrolled
                      ? 'text-[#123D2B] hover:bg-[#EDE6D6]'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  {t.nav.login}
                </Link>
                <Link to="/register" className="btn-amber px-5 py-2.5">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className={`md:hidden p-2 rounded-full ${scrolled ? 'text-[#123D2B] bg-white/80' : 'text-white bg-white/15'}`}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenu && (
          <div className="md:hidden bg-[#F7F2E7] border-b border-[#E5DEC9] px-4 py-4 space-y-3 shadow-lg">
            <div className="flex flex-wrap gap-3 text-sm font-semibold text-[#123D2B]">
              <a href="#features" onClick={() => setMobileMenu(false)}>Farmers</a>
              <a href="#spotlights" onClick={() => setMobileMenu(false)}>Buyers</a>
              <a href="#demo-roles" onClick={() => setMobileMenu(false)}>Demo Roles</a>
              <a href="#insights" onClick={() => setMobileMenu(false)}>Insights</a>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E5DEC9]">
              <LanguageSwitcher compact />
              <Link to={user ? '/dashboard' : '/login'} className="btn-primary px-4 py-2 text-xs">
                {user ? 'Dashboard' : t.nav.login}
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. Cinematic Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#0A2419] pt-24 pb-16">
        <img
          src="/images/hero-wheat.jpg"
          alt="Golden sunrise over Punjab wheat fields"
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns opacity-80"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(18,61,43,0.94) 0%, rgba(18,61,43,0.78) 52%, rgba(18,61,43,0.32) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 text-white animate-fade-up">
            {/* Location Chip */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-semibold text-[#FDF3DF]">
              <MapPin className="h-3.5 w-3.5 text-[#E9A93B]" />
              <span>Punjab • Haryana • Pan-India | English • हिन्दी • ਪੰਜਾਬੀ</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight text-white">
              Grow the right crop,{' '}
              <span className="text-[#E9A93B]">protect your soil</span>, and sell at fair value.
            </h1>

            <p className="text-base sm:text-lg text-emerald-50/90 max-w-xl leading-relaxed">
              AgriSaathi brings clear crop planning, soil nutrient guidance, leaf disease screening,
              machinery rentals, and direct buyer trading into one simple workspace built for Indian farms.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to={user ? '/dashboard' : '/register'} className="btn-amber px-7 py-3.5 text-base">
                {user ? 'Open My Farm Studio' : 'Get Started Free'}
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
              <a
                href="#demo-roles"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base transition"
              >
                Try 1-Click Role Demo
              </a>
            </div>
          </div>

          {/* 2 Floating Glass Stat Cards */}
          <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-4 max-w-md lg:ml-auto w-full">
            <div className="agri-glass-stat p-6 text-white animate-float-slow">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-[#E9A93B]">
                  Complete Farm Cycle
                </span>
                <Sprout className="h-5 w-5 text-[#E9A93B]" />
              </div>
              <p className="font-display text-3xl font-bold mt-2">7 Integrated Tools</p>
              <p className="text-xs text-emerald-100/80 mt-1.5 leading-relaxed">
                From pre-sowing crop &amp; soil planning to leaf checks, tractor rentals, and direct mandi sales.
              </p>
            </div>

            <div
              className="agri-glass-stat p-6 text-white animate-float-slow"
              style={{ animationDelay: '1.8s' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-[#E9A93B]">
                  Transparent Data
                </span>
                <ShieldCheck className="h-5 w-5 text-[#E9A93B]" />
              </div>
              <p className="font-display text-3xl font-bold mt-2">ICAR &amp; MSP Cited</p>
              <p className="text-xs text-emerald-100/80 mt-1.5 leading-relaxed">
                Zero fabricated weather or live prices — every recommendation shows its exact assumptions and source.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust Strip + Crop Marquee */}
      <section className="bg-[#123D2B] text-white border-y border-white/10 py-4 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center gap-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E9A93B] shrink-0">
            ICAR-Referenced • 3 Languages • 4 Roles
          </span>
          <div className="flex-1 overflow-hidden w-full">
            <div className="animate-marquee gap-8 items-center text-sm text-emerald-100/85 font-medium">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span key={idx} className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E9A93B]" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Problem Section */}
      <section
        ref={probRef}
        className={`max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20 reveal-section ${probVis ? 'is-visible' : ''}`}
      >
        <div className="max-w-2xl mb-10">
          <span className="badge-amber mb-3">Why AgriSaathi Exists</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2B] leading-tight">
            Farming decisions shouldn&apos;t rely on guesswork or middlemen.
          </h2>
          <p className="text-sm sm:text-base text-[#4B6153] mt-2.5 leading-relaxed">
            Small and marginal farmers often face three avoidable hurdles every season:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PAIN_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="agri-card agri-card-hover p-6 space-y-3"
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <div className="h-11 w-11 rounded-2xl bg-[#FDF3DF] text-[#6B4A2B] flex items-center justify-center">
                  <Icon className="h-5.5 w-5.5 text-[#C8891F]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#123D2B]">{card.title}</h3>
                <p className="text-sm text-[#4B6153] leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Feature Bento Grid (3 + 3 + 1 photo cards, zero empty gap) */}
      <section
        id="features"
        ref={bentoRef}
        className={`max-w-7xl mx-auto px-4 sm:px-8 py-10 pb-20 reveal-section ${bentoVis ? 'is-visible' : ''}`}
      >
        <div className="mb-9">
          <span className="badge-green mb-3">Complete Farming Suite</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2B]">
            7 Integrated Modules for Every Stage
          </h2>
        </div>

        {/* Top 6 cards in 3 + 3 grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {BENTO_FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="agri-card agri-card-hover overflow-hidden flex flex-col"
                style={{ transitionDelay: `${i * 70}ms` }}
              >
                <div className="relative h-48 overflow-hidden bg-[#EDE6D6]">
                  <img
                    src={f.img}
                    alt={f.title}
                    className="w-full h-full object-cover card-zoom-img"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold bg-[#123D2B]/85 text-[#F2BE63] backdrop-blur-xs">
                    {f.tag}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="h-9 w-9 rounded-xl bg-[#EEF7F2] text-[#2F7A4F] flex items-center justify-center shrink-0">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#123D2B]">{f.title}</h3>
                  </div>
                  <p className="text-sm text-[#4B6153] leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 7th Wide Card spanning full width (fixes empty slot!) */}
        <div className="mt-6 agri-card agri-card-hover overflow-hidden grid lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 h-56 lg:h-full overflow-hidden bg-[#EDE6D6]">
            <img
              src="/images/hero-wheat.jpg"
              alt="Unified Farm Decision Dashboard"
              className="w-full h-full object-cover card-zoom-img"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
            <span className="badge-amber">Unified Workspace</span>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#123D2B] text-[#E9A93B] flex items-center justify-center shrink-0">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#123D2B]">
                Decision Dashboard &amp; Printable Farm Reports
              </h3>
            </div>
            <p className="text-sm sm:text-base text-[#4B6153] leading-relaxed">
              Track total acreage, compare saved crop plans in INR, monitor soil N/P/K trends over seasons,
              and export JSON or print-ready summaries for bank or KVK visits.
            </p>
            <Link to={user ? '/dashboard' : '/register'} className="btn-amber px-5 py-2.5">
              Explore Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Feature Spotlights (3 alternating blocks) */}
      <section
        id="spotlights"
        ref={spotRef}
        className={`bg-white/65 border-y border-[#E5DEC9] py-16 lg:py-20 reveal-section ${spotVis ? 'is-visible' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-16">
          {/* Spotlight 1: Crop Plan */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="badge-green">Spotlight 01 • Crop Plan</span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#123D2B]">
                Compare crops side-by-side before you sow.
              </h3>
              <p className="text-sm sm:text-base text-[#4B6153] leading-relaxed">
                Select a saved plot or enter soil type, water source, pH, and budget. AgriSaathi ranks suitable
                crops with expected yield ranges, input cost estimates, and explicit cautions.
              </p>
              <ul className="space-y-2 text-sm text-[#123D2B] font-medium">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#2F7A4F]" /> Suitability score (0–100) with plain-language reasons</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#2F7A4F]" /> Flags missing soil test values honestly</li>
              </ul>
            </div>
            <div className="lg:col-span-6">
              <div className="agri-card p-5 max-w-md mx-auto shadow-lg">
                <img src="/images/crop-plan.jpg" alt="Crop plan preview" className="w-full h-44 object-cover rounded-xl mb-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-[#123D2B]">Wheat (HD-3086) • Rabi</p>
                    <p className="text-xs text-[#546B5C]">Alluvial • Canal • 3 Acres</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#123D2B] text-[#E9A93B] text-xs font-bold">92% Fit</span>
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight 2: Leaf Scan (reversed) */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <div className="agri-card p-5 max-w-md mx-auto shadow-lg">
                <img src="/images/disease-leaf.jpg" alt="Leaf disease scan preview" className="w-full h-44 object-cover rounded-xl mb-4" />
                <div className="rounded-xl bg-[#FDF3DF] border border-[#E9A93B]/35 p-3 text-xs text-[#6B4A2B]">
                  <p className="font-bold text-[#123D2B]">Early Visual Check • Consult KVK Before Spraying</p>
                  <p className="mt-1">Confidence band shown clearly with preventive cultural practices — never unverified dosages.</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
              <span className="badge-amber">Spotlight 02 • Leaf Scan</span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#123D2B]">
                Spot leaf stress early with safe next steps.
              </h3>
              <p className="text-sm sm:text-base text-[#4B6153] leading-relaxed">
                Upload a leaf photo to run an AI visual screening check, log crop symptoms against your plot,
                and get cautious extension guidance to verify with your local KVK officer.
              </p>
            </div>
          </div>

          {/* Spotlight 3: Marketplace */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="badge-green">Spotlight 03 • Direct Marketplace</span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#123D2B]">
                List produce &amp; negotiate directly with buyers.
              </h3>
              <p className="text-sm sm:text-base text-[#4B6153] leading-relaxed">
                Publish harvest lots with quantity, grade, and preferred price. Verified buyers submit offers
                and both sides track enquiry, acceptance, and completion statuses clearly.
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="agri-card p-5 max-w-md mx-auto shadow-lg">
                <img src="/images/marketplace-mandi.jpg" alt="Direct marketplace preview" className="w-full h-44 object-cover rounded-xl mb-4" />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-display font-bold text-[#123D2B]">Basmati 1121 • 40 Quintals</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Active Listing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. How It Works (4 steps with filling progress line) */}
      <section
        ref={howRef}
        className={`max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20 reveal-section ${howVis ? 'is-visible' : ''}`}
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="badge-green mb-3">Simple 4-Step Flow</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2B]">
            How AgriSaathi Works
          </h2>
        </div>

        <div className="relative">
          {/* Progress line */}
          <div className="hidden lg:block absolute top-7 left-12 right-12 h-1 bg-[#E5DEC9] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2F7A4F] transition-all duration-1000 ease-out"
              style={{ width: howVis ? '100%' : '0%' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {HOW_STEPS.map((st, idx) => (
              <div key={st.num} className="agri-card p-6 space-y-3" style={{ transitionDelay: `${idx * 80}ms` }}>
                <div className="h-12 w-12 rounded-full bg-[#123D2B] text-[#E9A93B] font-display font-bold text-lg flex items-center justify-center shadow-md">
                  {st.num}
                </div>
                <h3 className="font-display font-bold text-lg text-[#123D2B]">{st.title}</h3>
                <p className="text-sm text-[#4B6153] leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Role Explorer (Demo password hidden in small toggleable panel) */}
      <section id="demo-roles" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <span className="badge-amber mb-2">1-Click Role Explorer</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#123D2B]">
              Try Any Role Instantly
            </h2>
            <p className="text-sm text-[#4B6153] mt-1">
              Click <strong>Try demo</strong> on any card to sign in with seeded plots, listings, and rentals.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDemoCreds((s) => !s)}
            className="btn-secondary text-xs px-4 py-2 w-fit"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{showDemoCreds ? 'Hide demo password' : 'Try demo credentials'}</span>
          </button>
        </div>

        {showDemoCreds && (
          <div className="mb-6 rounded-2xl bg-white border border-[#E5DEC9] p-4 text-xs text-[#4B6153] flex flex-wrap items-center gap-4 shadow-xs">
            <span>
              Demo Password for all accounts:{' '}
              <code className="px-2 py-0.5 rounded bg-[#F7F2E7] border border-[#DDD3BC] font-mono font-bold text-[#123D2B]">
                Demo@1234
              </code>
            </span>
            <span>Sign in manually anytime at <Link to="/login" className="font-bold text-[#2F7A4F] underline">/login</Link>.</span>
          </div>
        )}

        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-2 snap-x">
          {DEMO_ACCOUNTS.map((acct) => (
            <div
              key={acct.role}
              className={`min-w-[260px] md:min-w-0 snap-start rounded-[22px] p-5 border flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg ${
                acct.dark
                  ? 'bg-[#123D2B] text-white border-[#1E6145]'
                  : 'bg-white text-[#123D2B] border-[#E5DEC9]'
              }`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={acct.avatar}
                  alt={acct.name}
                  className="h-12 w-12 rounded-full object-cover border-2 border-[#E9A93B] shrink-0"
                />
                <div className="min-w-0">
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${acct.dark ? 'text-[#E9A93B]' : 'text-[#2F7A4F]'}`}>
                    {acct.title}
                  </p>
                  <p className="font-display text-base font-bold truncate">{acct.name}</p>
                  <p className={`text-xs truncate ${acct.dark ? 'text-emerald-100/75' : 'text-[#546B5C]'}`}>{acct.region}</p>
                </div>
              </div>

              <button
                onClick={() => handleDemoLogin(acct)}
                disabled={busyRole === acct.role}
                className="btn-amber w-full py-2 text-xs"
              >
                {busyRole === acct.role ? 'Signing in...' : 'Try demo'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Impact Band (Dark green with real counting numbers) */}
      <section
        ref={impactRef}
        className="bg-[#123D2B] text-white py-14 border-y border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#E9A93B]">
              <CountUp target={7} active={impactVis} />
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 font-medium">Integrated Farm Modules</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#E9A93B]">
              <CountUp target={3} active={impactVis} />
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 font-medium">Regional Languages (EN / हिं / ਪੰ)</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#E9A93B]">
              <CountUp target={4} active={impactVis} />
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 font-medium">Dedicated User Roles</p>
          </div>
          <div>
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#E9A93B]">
              <CountUp target={100} suffix="%" active={impactVis} />
            </p>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-2 font-medium">Cited Reference Sources</p>
          </div>
        </div>
      </section>

      {/* 10. Testimonials */}
      <section
        ref={testRef}
        className={`max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-20 reveal-section ${testVis ? 'is-visible' : ''}`}
      >
        <div className="mb-8">
          <span className="badge-green mb-2">Community Stories (Illustrative)</span>
          <h2 className="font-display text-3xl font-bold text-[#123D2B]">
            Built for Real Field Workflows
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div key={item.name} className="agri-card p-6 flex flex-col justify-between gap-5">
              <p className="text-sm text-[#2F4537] leading-relaxed italic">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-3 border-t border-[#EDE6D6]">
                <img
                  src={item.img}
                  alt={item.name}
                  className="h-11 w-11 rounded-full object-cover border border-[#D9D0BA]"
                />
                <div>
                  <p className="font-display font-bold text-sm text-[#123D2B]">{item.name}</p>
                  <p className="text-xs text-[#546B5C]">{item.place}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Transparency / Tech ("Algorithmic + Agronomic Core" moved here per PDF!) */}
      <section id="insights" className="max-w-7xl mx-auto px-4 sm:px-8 py-6 pb-16">
        <div className="agri-dark-card text-white p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#E9A93B]">
              <Sparkles className="h-3.5 w-3.5" /> Under the Hood
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Algorithmic + Agronomic Core
            </h2>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              For researchers and technical reviewers: every calculation is deterministic, explainable, and cites its static agronomic reference.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
              <p className="text-xs text-[#E9A93B] font-bold">Optimization</p>
              <p className="font-display text-lg font-bold mt-1">0/1 Knapsack DP</p>
              <p className="text-xs text-emerald-100/75 mt-1">Compared against Greedy baseline under land/budget/water limits</p>
            </div>
            <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
              <p className="text-xs text-[#E9A93B] font-bold">Soil Reference</p>
              <p className="font-display text-lg font-bold mt-1">ICAR N/P/K Norms</p>
              <p className="text-xs text-emerald-100/75 mt-1">Gap analysis with pH checks &amp; uncertainty notes</p>
            </div>
            <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
              <p className="text-xs text-[#E9A93B] font-bold">Marketplace</p>
              <p className="font-display text-lg font-bold mt-1">Direct Trade States</p>
              <p className="text-xs text-emerald-100/75 mt-1">Structured enquiry, acceptance &amp; completion lifecycle</p>
            </div>
            <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
              <p className="text-xs text-[#E9A93B] font-bold">Machinery</p>
              <p className="font-display text-lg font-bold mt-1">Conflict-Free Guard</p>
              <p className="text-xs text-emerald-100/75 mt-1">Date-overlap validation before booking confirmation</p>
            </div>
          </div>
        </div>
      </section>

      {/* 12. FAQ + Final CTA + Rich Footer */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8 py-10 pb-16">
        <div className="text-center mb-8">
          <span className="badge-green mb-2">Questions &amp; Answers</span>
          <h2 className="font-display text-3xl font-bold text-[#123D2B]">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="agri-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-[#123D2B]"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#2F7A4F]' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-[#4B6153] leading-relaxed border-t border-[#F0EAE0] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Final Call to Action */}
        <div className="mt-14 rounded-[24px] bg-[#123D2B] text-white p-8 sm:p-10 text-center space-y-5 shadow-xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Ready to plan your next season with clarity?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/85 max-w-xl mx-auto">
            Create a free AgriSaathi account in under a minute or explore with 1-click demo roles.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link to={user ? '/dashboard' : '/register'} className="btn-amber px-8 py-3.5 text-base">
              {user ? 'Open Dashboard' : 'Create Free Account'} <ArrowRight className="h-4.5 w-4.5" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#0A2419] text-emerald-100/75 border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-[#E9A93B] text-[#123D2B] flex items-center justify-center">
              <Wheat className="h-4 w-4" />
            </div>
            <span className="font-display font-bold text-white text-base">AgriSaathi</span>
          </div>
          <p>Transparent Decision Support • ICAR &amp; MSP Cited • EN / हिन्दी / ਪੰਜਾਬੀ</p>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Get Started Button */}
      <div className="md:hidden fixed bottom-3 inset-x-4 z-40">
        <Link to={user ? '/dashboard' : '/register'} className="btn-amber w-full py-3.5 shadow-xl">
          {user ? 'Open Dashboard' : 'Get Started Free'} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
