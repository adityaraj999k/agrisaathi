import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Sprout,
  Calculator,
  FlaskConical,
  ScanLine,
  Store,
  Tractor,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Wheat,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from '../components/ui/UiKit';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard, roles: ['farmer', 'buyer', 'equipment_owner', 'admin'] },
    { to: '/plots', label: t.nav.plots, icon: MapPin, roles: ['farmer', 'admin'] },
    { to: '/crop-advisor', label: t.nav.cropAdvisor, icon: Sprout, roles: ['farmer', 'admin'] },
    { to: '/optimizer', label: t.nav.optimizer, icon: Calculator, roles: ['farmer', 'admin'] },
    { to: '/soil-advisor', label: t.nav.soilAdvisor, icon: FlaskConical, roles: ['farmer', 'admin'] },
    { to: '/disease-check', label: t.nav.diseaseCheck, icon: ScanLine, roles: ['farmer', 'admin'] },
    { to: '/marketplace', label: t.nav.marketplace, icon: Store, roles: ['farmer', 'buyer', 'admin'] },
    { to: '/equipment', label: t.nav.equipment, icon: Tractor, roles: ['farmer', 'equipment_owner', 'admin'] },
    { to: '/admin', label: t.nav.admin, icon: ShieldCheck, roles: ['admin'] },
  ].filter((item) => !user || item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#113725] text-[#eef5ef]">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-[#f0ad42] text-[#113725] flex items-center justify-center shadow-md">
            <Wheat className="h-6 w-6" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none text-white">{t.brand}</p>
            <p className="text-[11px] text-emerald-200/80 mt-1">Smart Agri Suite</p>
          </div>
        </Link>
        <button onClick={() => setMobileOpen(false)} className="lg:hidden text-emerald-100">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#f0ad42] text-[#113725] font-semibold shadow-sm'
                    : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        {user && (
          <div className="rounded-xl bg-white/8 p-3">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-xs text-emerald-200/80 mt-0.5 capitalize">
              {t.roles[user.role] || user.role} {user.region ? `• ${user.region}` : ''}
            </p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-emerald-50 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f3ea]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block w-68 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 bg-[#f6f3ea]/90 backdrop-blur-md border-b border-[#e4decb] px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#d9d1bc] bg-white text-[#143322]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#3f5b4a] bg-[#e9f1eb] px-3 py-1 rounded-full">
              {t.common.demoBadge}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
