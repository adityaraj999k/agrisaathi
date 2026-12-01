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
  ChevronRight,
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
    { to: '/dashboard',   label: t.nav.dashboard,   icon: LayoutDashboard, roles: ['farmer', 'buyer', 'equipment_owner', 'admin'] },
    { to: '/plots',       label: t.nav.plots,       icon: MapPin,          roles: ['farmer', 'admin'] },
    { to: '/crop-advisor',label: t.nav.cropAdvisor, icon: Sprout,          roles: ['farmer', 'admin'] },
    { to: '/optimizer',   label: t.nav.optimizer,   icon: Calculator,      roles: ['farmer', 'admin'] },
    { to: '/soil-advisor',label: t.nav.soilAdvisor, icon: FlaskConical,    roles: ['farmer', 'admin'] },
    { to: '/disease-check',label: t.nav.diseaseCheck,icon: ScanLine,       roles: ['farmer', 'admin'] },
    { to: '/marketplace', label: t.nav.marketplace, icon: Store,           roles: ['farmer', 'buyer', 'admin'] },
    { to: '/equipment',   label: t.nav.equipment,   icon: Tractor,         roles: ['farmer', 'equipment_owner', 'admin'] },
    { to: '/admin',       label: t.nav.admin,       icon: ShieldCheck,     roles: ['admin'] },
  ].filter((item) => !user || item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  /* Avatar initials */
  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const SidebarContent = () => (
    <div className="flex flex-col h-full gradient-sidebar text-white">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b border-white/8 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-2xl bg-[#E9A93B] text-[#123D2B] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Wheat className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none tracking-tight">{t.brand}</p>
            <p className="text-[11px] text-emerald-300/70 mt-0.5 tracking-wide">Smart Agri Suite</p>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 transition text-emerald-200"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#f0ad42]/20 to-[#f0ad42]/10 text-[#f8c96a] border border-[#f0ad42]/25 font-semibold shadow-sm'
                    : 'text-emerald-100/75 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-4.5 w-4.5 shrink-0 transition-colors ${isActive ? 'text-[#f0ad42]' : ''}`} />
                  <span className="flex-1">{item.label}</span>
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-[#f0ad42]/60" />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t border-white/8 space-y-3">
        {user && (
          <div className="rounded-xl bg-white/6 border border-white/8 p-3 flex items-center gap-3">
            {/* Avatar */}
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#f0ad42] to-[#d98a1e] text-[#113524] flex items-center justify-center font-bold text-sm shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-tight">{user.name}</p>
              <p className="text-xs text-emerald-300/70 mt-0.5 capitalize truncate">
                {t.roles?.[user.role] || user.role}{user.region ? ` • ${user.region}` : ''}
              </p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold text-emerald-100 border border-white/8 transition-all duration-150 hover:border-white/16"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.nav.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-soil-50)' }}>
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block w-64 xl:w-68 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full shadow-2xl">
            <SidebarContent />
          </div>
          <div
            className="flex-1 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-[#F7F2E7]/90 backdrop-blur-md border-b border-[#E5DEC9] px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#d9d1bc] bg-white text-[#143322] hover:bg-[#f4efe0] transition shadow-sm"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[#376147] bg-[#e5f1e9] border border-[#c2d9cb] px-3 py-1 rounded-full tracking-wide uppercase">
              {t.common.demoBadge}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-8 py-7 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
