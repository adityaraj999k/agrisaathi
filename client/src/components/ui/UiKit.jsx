import { AlertCircle, Info, ShieldAlert, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function PageHeader({ title, subtitle, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        {badge && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-900/10 px-3 py-1 text-xs font-semibold text-emerald-900 mb-2">
            {badge}
          </span>
        )}
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#143322]">
          {title}
        </h1>
        {subtitle && <p className="text-sm sm:text-base text-[#4a6152] mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 no-print">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, sublabel, icon: Icon, tone = 'forest' }) {
  const toneStyles = {
    forest: 'bg-[#14452f] text-white',
    amber: 'bg-[#fdf3dc] text-[#7c4a08] border border-[#f2d699]',
    sage: 'bg-[#e7f2eb] text-[#14452f]',
    clay: 'bg-[#fbeee9] text-[#8c3318]',
  };
  return (
    <div className="agri-card agri-card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5b7163]">{label}</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#143322]">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-[#5d7365]">{sublabel}</p>}
        </div>
        {Icon && (
          <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${toneStyles[tone]}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}

export function DisclaimerBanner({ text, variant = 'advisory' }) {
  const { t } = useLanguage();
  const body = text || t.common.advisoryNotice;
  const styles =
    variant === 'warning'
      ? 'bg-amber-50 border-amber-200 text-amber-950'
      : 'bg-[#eff5f1] border-[#cde0d3] text-[#1d4630]';

  return (
    <div className={`rounded-2xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm ${styles}`}>
      <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 opacity-80" />
      <p className="leading-relaxed">{body}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="agri-card p-10 text-center flex flex-col items-center justify-center border-dashed border-2 border-[#d4ccb4] bg-[#fbf9f4]">
      {Icon && (
        <div className="h-14 w-14 rounded-2xl bg-[#e7f1ea] text-[#1b5e3f] flex items-center justify-center mb-4">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-lg font-bold text-[#143322]">{title}</h3>
      {description && <p className="text-sm text-[#5b7163] mt-1.5 max-w-md">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingCards({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="agri-card p-5 animate-pulse space-y-3">
          <div className="h-3 w-24 bg-[#e5dfd0] rounded" />
          <div className="h-7 w-36 bg-[#ddd5c1] rounded" />
          <div className="h-3 w-48 bg-[#eee9dc] rounded" />
        </div>
      ))}
    </div>
  );
}

export function StatusPill({ status }) {
  const map = {
    active: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    available: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    approved: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    accepted: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    completed: 'bg-teal-100 text-teal-900 border-teal-200',
    requested: 'bg-amber-100 text-amber-900 border-amber-200',
    paused: 'bg-stone-200 text-stone-800 border-stone-300',
    maintenance: 'bg-amber-100 text-amber-900 border-amber-200',
    rejected: 'bg-rose-100 text-rose-900 border-rose-200',
    cancelled: 'bg-stone-200 text-stone-700 border-stone-300',
    sold: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    removed: 'bg-rose-100 text-rose-900 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${
        map[status] || 'bg-stone-100 text-stone-800 border-stone-200'
      }`}
    >
      {status}
    </span>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4">
      <div className="agri-card max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {danger ? <AlertCircle className="h-5 w-5 text-rose-600" /> : <Info className="h-5 w-5 text-emerald-700" />}
            <h3 className="font-display text-lg font-bold text-[#143322]">{title}</h3>
          </div>
          <button onClick={onClose} className="text-[#5b7163] hover:text-[#143322]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-sm text-[#4a6152] leading-relaxed">{message}</p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#d6ceb8] text-sm font-semibold text-[#334a3c] hover:bg-[#f2ede0]"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-semibold text-white ${
              danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#14452f] hover:bg-[#0f3322]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useLanguage();
  const options = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'हिं' },
    { code: 'pa', label: 'ਪੰ' },
  ];
  return (
    <div className="inline-flex items-center rounded-xl bg-[#ede8d8] p-1 border border-[#dcd4be]">
      {options.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => setLang(opt.code)}
          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
            lang === opt.code
              ? 'bg-[#14452f] text-white shadow-xs'
              : 'text-[#445c4d] hover:text-[#143322]'
          } ${compact ? 'px-2' : ''}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
