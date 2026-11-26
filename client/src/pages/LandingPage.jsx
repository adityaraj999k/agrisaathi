import { Link } from 'react-router-dom';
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
  Sparkles,
  Wheat,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { LanguageSwitcher } from '../components/ui/UiKit';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const DEMO_ACCOUNTS = [
  {
    role: 'farmer',
    title: 'Farmer Account',
    name: 'Harpreet Singh Gill',
    region: 'Punjab • 2 Plots',
    email: 'farmer@agrisaathi.in',
    accent: 'from-emerald-800 to-emerald-950 text-white',
  },
  {
    role: 'buyer',
    title: 'Buyer / Mandi',
    name: 'Ananya Traders',
    region: 'Haryana • Grain Buyer',
    email: 'buyer@agrisaathi.in',
    accent: 'from-amber-100 to-amber-50 text-[#4c2e04] border border-amber-200',
  },
  {
    role: 'equipment_owner',
    title: 'Equipment Owner',
    name: 'Balwinder Agro Rentals',
    region: 'Punjab • 3 Machines',
    email: 'owner@agrisaathi.in',
    accent: 'from-stone-100 to-white text-[#17281e] border border-[#dad2bc]',
  },
  {
    role: 'admin',
    title: 'Platform Admin',
    name: 'Dr. Kavita Sharma',
    region: 'Moderation & Catalog',
    email: 'admin@agrisaathi.in',
    accent: 'from-teal-900 to-emerald-950 text-white',
  },
];

const MODULES = [
  { icon: Sprout, title: 'Crop Recommendation', desc: 'Season, soil pH, water & budget suitability with transparent logic.' },
  { icon: Calculator, title: 'Profit Optimizer (DP)', desc: 'Greedy vs 0/1 Knapsack Dynamic Programming & multi-constraint planner.' },
  { icon: FlaskConical, title: 'Soil & Fertilizer Advisor', desc: 'ICAR-referenced N/P/K & pH gap analysis with safety guidance.' },
  { icon: ScanLine, title: 'AI Disease Screening', desc: 'Leaf image check with confidence & cautious extension next steps.' },
  { icon: Store, title: 'Farmer Marketplace', desc: 'Direct produce listings, buyer enquiries, order states & reviews.' },
  { icon: Tractor, title: 'Equipment Rental', desc: 'Machinery discovery with date-conflict prevention & owner approvals.' },
  { icon: BarChart3, title: 'Decision Dashboard', desc: 'Unified charts, contextual alerts & printable farm reports.' },
];

export default function LandingPage() {
  const { user, login } = useAuth();
  const { t } = useLanguage();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [busyRole, setBusyRole] = useState(null);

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
    <div className="min-h-screen bg-[#f6f3ea] text-[#17281e]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-[#f6f3ea]/90 backdrop-blur-md border-b border-[#e4decb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#14452f] text-[#f0ad42] flex items-center justify-center shadow-sm">
              <Wheat className="h-6 w-6" />
            </div>
            <div>
              <span className="font-display text-xl font-bold text-[#143322]">{t.brand}</span>
              <span className="hidden sm:block text-[11px] text-[#566d5e]">{t.tagline}</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSwitcher compact />
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold hover:bg-[#0f3322] transition inline-flex items-center gap-1.5"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl border border-[#cfc6ad] bg-white text-sm font-semibold text-[#17281e] hover:bg-[#efeae0] transition"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-[#14452f] text-white text-sm font-semibold hover:bg-[#0f3322] transition"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-16 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#e6efe8] border border-[#c8dccd] px-3.5 py-1.5 text-xs font-semibold text-[#14452f]">
              <Sparkles className="h-3.5 w-3.5 text-[#d98a1e]" />
              <span>English • हिन्दी • ਪੰਜਾਬੀ | Full-Stack Decision Support</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#113322]">
              Smarter crop plans, <span className="text-[#1f6b48]">fairer markets</span>, & soil-first decisions.
            </h1>

            <p className="text-base sm:text-lg text-[#455c4d] max-w-2xl leading-relaxed">
              AgriSaathi unites explainable crop planning, 0/1 Knapsack profit optimization, ICAR-sourced soil guidance,
              AI leaf disease screening, direct buyer trading, and machinery rentals in one farmer-friendly workspace.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="px-6 py-3.5 rounded-2xl bg-[#14452f] text-white font-semibold text-sm sm:text-base shadow-md hover:bg-[#0f3322] transition inline-flex items-center gap-2"
              >
                {user ? 'Go to My Farm Studio' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#demo-roles"
                className="px-6 py-3.5 rounded-2xl bg-white border border-[#d6ceb8] text-[#17281e] font-semibold text-sm sm:text-base hover:bg-[#f2ede0] transition"
              >
                Try 1-Click Role Demos
              </a>
            </div>
          </div>

          {/* Right Editorial Summary Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#113725] text-white p-7 shadow-xl border border-emerald-900/40 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                  Algorithmic + Agronomic Core
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-emerald-100">
                  7 Integrated Modules
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs text-emerald-200">Optimization</p>
                  <p className="font-display text-xl font-bold mt-1">Knapsack DP</p>
                  <p className="text-[11px] text-emerald-200/80 mt-1">vs Greedy baseline</p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs text-emerald-200">Soil Reference</p>
                  <p className="font-display text-xl font-bold mt-1">ICAR N/P/K</p>
                  <p className="text-[11px] text-emerald-200/80 mt-1">pH + uncertainty notes</p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs text-emerald-200">Marketplace</p>
                  <p className="font-display text-xl font-bold mt-1">Direct Trade</p>
                  <p className="text-[11px] text-emerald-200/80 mt-1">Enquiry & order states</p>
                </div>
                <div className="rounded-2xl bg-white/8 p-4">
                  <p className="text-xs text-emerald-200">Machinery</p>
                  <p className="font-display text-xl font-bold mt-1">Conflict-Free</p>
                  <p className="text-[11px] text-emerald-200/80 mt-1">Date-overlap guard</p>
                </div>
              </div>

              <div className="rounded-2xl bg-amber-400/15 border border-amber-300/25 p-3.5 flex items-start gap-2.5 text-xs text-amber-100">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
                <span>
                  Transparent assumptions: no fabricated weather or live mandi prices; every estimate cites its reference source.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1-Click Demo Roles */}
      <section id="demo-roles" className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#143322]">
            Instant Role Explorer (Demo Accounts)
          </h2>
          <p className="text-sm text-[#4a6152] mt-1">
            Click any role below to sign in immediately with seeded plots, listings, equipment, and records (Password: <code className="px-1.5 py-0.5 bg-white rounded border border-[#dcd4be]">Demo@1234</code>).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_ACCOUNTS.map((acct) => (
            <button
              key={acct.role}
              onClick={() => handleDemoLogin(acct)}
              disabled={busyRole === acct.role}
              className={`text-left rounded-2xl p-5 shadow-sm transition transform hover:-translate-y-1 bg-gradient-to-br ${acct.accent}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider opacity-80">{acct.title}</span>
                <ArrowRight className="h-4 w-4 opacity-80" />
              </div>
              <p className="font-display text-lg font-bold">{acct.name}</p>
              <p className="text-xs opacity-80 mt-1">{acct.region}</p>
              <p className="text-[11px] opacity-70 mt-3 font-mono">{busyRole === acct.role ? 'Signing in...' : acct.email}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Modules Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#143322] mb-6">
          Complete Farming Cycle Coverage
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} className="agri-card agri-card-hover p-5">
                <div className="h-10 w-10 rounded-xl bg-[#e7f2eb] text-[#14452f] flex items-center justify-center mb-3.5">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display font-bold text-base text-[#143322]">{m.title}</h3>
                <p className="text-xs sm:text-sm text-[#546a5c] mt-1.5 leading-relaxed">{m.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
