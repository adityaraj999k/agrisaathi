import { AlertCircle, Info, ShieldAlert, X, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/* ── PageHeader ────────────────────────────────── */
export function PageHeader({ title, subtitle, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div>
        {badge && (
          <span className="badge-green mb-2.5">
            {badge}
          </span>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#113524]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-[#4a6152] mt-1.5 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 no-print shrink-0">{actions}</div>
      )}
    </div>
  );
}

/* ── StatCard ──────────────────────────────────── */
export function StatCard({ label, value, sublabel, icon: Icon, tone = 'forest' }) {
  const toneConfig = {
    forest: {
      icon: 'bg-gradient-to-br from-[#17472f] to-[#113524] text-white shadow-[0_6px_18px_-4px_rgba(17,53,36,0.4)]',
      accent: '#17472f',
    },
    amber: {
      icon: 'bg-gradient-to-br from-[#f0ad42] to-[#d98a1e] text-[#4c2a04] shadow-[0_6px_18px_-4px_rgba(217,138,30,0.35)]',
      accent: '#d98a1e',
    },
    sage: {
      icon: 'bg-gradient-to-br from-[#5aaa7d] to-[#3a9163] text-white shadow-[0_6px_18px_-4px_rgba(58,145,99,0.35)]',
      accent: '#267349',
    },
    clay: {
      icon: 'bg-gradient-to-br from-[#e06540] to-[#c4542f] text-white shadow-[0_6px_18px_-4px_rgba(196,84,47,0.35)]',
      accent: '#c4542f',
    },
  };

  const cfg = toneConfig[tone] || toneConfig.forest;

  return (
    <div className="agri-card agri-card-hover p-5 group relative overflow-hidden">
      {/* Subtle accent strip */}
      <div
        className="absolute left-0 top-0 h-full w-1 rounded-l-[1.25rem] opacity-70"
        style={{ background: cfg.accent }}
      />
      <div className="flex items-start justify-between gap-3 pl-2">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#607a6b]">{label}</p>
          <p className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#113524] leading-none">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1.5 text-xs text-[#5d7365] leading-snug">{sublabel}</p>
          )}
        </div>
        {Icon && (
          <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 ${cfg.icon} transition-transform duration-200 group-hover:scale-110`}>
            <Icon className="h-5.5 w-5.5" />
          </div>
        )}
      </div>
    </div>
  );
}

/* ── DisclaimerBanner ──────────────────────────── */
export function DisclaimerBanner({ text, variant = 'advisory' }) {
  const { t } = useLanguage();
  const body = text || t.common.advisoryNotice;

  const styles =
    variant === 'warning'
      ? 'bg-amber-50 border-amber-200 text-amber-950'
      : 'bg-[#ebf6f0] border-[#b8ddc9] text-[#1b4530]';

  return (
    <div className={`rounded-2xl border px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm ${styles}`}>
      <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 opacity-75" />
      <p className="leading-relaxed">{body}</p>
    </div>
  );
}

/* ── EmptyState ────────────────────────────────── */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="agri-card p-12 text-center flex flex-col items-center justify-center border-2 border-dashed border-[#d4ccb4] bg-[#fbf9f4]">
      {Icon && (
        <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-[#ebf6f0] to-[#d8ede2] text-[#267349] flex items-center justify-center mb-5 shadow-sm">
          <Icon className="h-8 w-8" />
        </div>
      )}
      <h3 className="font-display text-lg font-bold text-[#113524]">{title}</h3>
      {description && (
        <p className="text-sm text-[#5b7163] mt-2 max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ── LoadingCards ──────────────────────────────── */
export function LoadingCards({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="agri-card p-5 space-y-3 overflow-hidden">
          <div className="h-2.5 w-20 shimmer rounded-full" />
          <div className="h-8 w-32 shimmer rounded-lg" />
          <div className="h-2.5 w-44 shimmer rounded-full" />
        </div>
      ))}
    </div>
  );
}

/* ── StatusPill ────────────────────────────────── */
export function StatusPill({ status }) {
  const map = {
    active:      'bg-emerald-100 text-emerald-800 border-emerald-200',
    available:   'bg-emerald-100 text-emerald-800 border-emerald-200',
    approved:    'bg-emerald-100 text-emerald-800 border-emerald-200',
    accepted:    'bg-emerald-100 text-emerald-800 border-emerald-200',
    completed:   'bg-teal-100 text-teal-800 border-teal-200',
    requested:   'bg-amber-100 text-amber-900 border-amber-200',
    paused:      'bg-stone-100 text-stone-700 border-stone-200',
    maintenance: 'bg-orange-100 text-orange-800 border-orange-200',
    rejected:    'bg-rose-100 text-rose-800 border-rose-200',
    cancelled:   'bg-stone-100 text-stone-600 border-stone-200',
    sold:        'bg-indigo-100 text-indigo-800 border-indigo-200',
    removed:     'bg-rose-100 text-rose-800 border-rose-200',
  };

  const dotColors = {
    active: '#10b981', available: '#10b981', approved: '#10b981', accepted: '#10b981',
    completed: '#0d9488', requested: '#d97706', paused: '#78716c', maintenance: '#ea580c',
    rejected: '#e11d48', cancelled: '#57534e', sold: '#6366f1', removed: '#e11d48',
  };

  const dotColor = dotColors[status] || '#78716c';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
        map[status] || 'bg-stone-100 text-stone-700 border-stone-200'
      }`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ background: dotColor }}
      />
      {status}
    </span>
  );
}

/* ── ConfirmModal ──────────────────────────────── */
export function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="agri-card max-w-md w-full p-6 space-y-4 animate-fade-up">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${danger ? 'bg-rose-100' : 'bg-emerald-100'}`}>
              {danger
                ? <AlertCircle className="h-5 w-5 text-rose-600" />
                : <CheckCircle2 className="h-5 w-5 text-emerald-700" />}
            </div>
            <h3 className="font-display text-lg font-bold text-[#113524]">{title}</h3>
          </div>
          <button onClick={onClose} className="text-[#5b7163] hover:text-[#143322] transition p-1 rounded-lg hover:bg-[#f4efe0]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-sm text-[#4a6152] leading-relaxed pl-[52px]">{message}</p>
        <div className="flex justify-end gap-2.5 pt-1">
          <button
            onClick={onClose}
            className="btn-secondary text-xs px-4 py-2"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'btn-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── LanguageSwitcher ──────────────────────────── */
export function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useLanguage();
  const options = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हिं' },
    { code: 'pa', label: 'ਪੰ' },
  ];
  return (
    <div className="inline-flex items-center rounded-xl bg-[#eee8d8] p-1 border border-[#ddd5be] gap-0.5">
      {options.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => setLang(opt.code)}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
            lang === opt.code
              ? 'bg-[#17472f] text-white shadow-sm'
              : 'text-[#445c4d] hover:text-[#143322] hover:bg-white/60'
          } ${compact ? 'px-2' : ''}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
