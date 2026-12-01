import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Sprout,
  TrendingUp,
  Store,
  Printer,
  Download,
  AlertTriangle,
  Info,
  CloudOff,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import { apiRequest } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { DisclaimerBanner, EmptyState, LoadingCards, PageHeader, StatCard, StatusPill } from '../components/ui/UiKit';

export default function DashboardPage() {
  const { t } = useLanguage();
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/dashboard/summary')
      .then(setData)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleExportJson = async () => {
    try {
      const report = await apiRequest('/dashboard/report');
      const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `agrisaathi-farm-report-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      addToast('Farm report exported as JSON.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={t.dashboard.title} subtitle={t.dashboard.subtitle} />
        <LoadingCards count={4} />
      </div>
    );
  }

  if (!data) return null;

  const { counts, charts, alerts, recent, weatherNotice } = data;

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader
        badge={`Role: ${t.roles[data.user.role] || data.user.role}`}
        title={t.dashboard.title}
        subtitle={t.dashboard.subtitle}
        actions={
          <>
            <button onClick={() => window.print()} className="btn-secondary">
              <Printer className="h-4 w-4" />
              <span>{t.common.printReport}</span>
            </button>
            <button onClick={handleExportJson} className="btn-primary">
              <Download className="h-4 w-4" />
              <span>{t.common.exportJson}</span>
            </button>
          </>
        }
      />

      <DisclaimerBanner />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label={t.dashboard.totalLand}
          value={`${counts.totalAcres} ac`}
          sublabel={`${counts.plots} active farm plot(s)`}
          icon={MapPin}
          tone="forest"
        />
        <StatCard
          label={t.dashboard.savedPlans}
          value={counts.savedPlans}
          sublabel={`${counts.soilRecords} soil test(s) • ${counts.diseaseChecks} leaf scan(s)`}
          icon={Sprout}
          tone="sage"
        />
        <StatCard
          label={t.dashboard.projectedProfit}
          value={`₹${counts.totalEstimatedProfit.toLocaleString('en-IN')}`}
          sublabel="Sum across saved crop plans (estimate)"
          icon={TrendingUp}
          tone="amber"
        />
        <StatCard
          label={t.dashboard.activeDeals}
          value={counts.orders + counts.rentals}
          sublabel={`${counts.activeListings} active listing(s) • ${counts.ownedEquipment} machine(s)`}
          icon={Store}
          tone="clay"
        />
      </div>

      {/* Real Contextual Alerts + Weather Provider Transparency Notice */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 agri-card p-6 space-y-3.5">
          <h2 className="font-display text-lg font-bold text-[#113524]">Contextual Farm &amp; Trade Alerts</h2>
          {alerts.length === 0 ? (
            <div className="rounded-xl bg-[#ebf6f0] border border-[#c3e5d2] px-4 py-3.5 flex items-center gap-3 text-sm text-[#17472f]">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#267349]" />
              <span>All plots, orders, and rentals are up to date with no pending actions.</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {alerts.map((al) => (
                <div
                  key={al.id}
                  className={`rounded-xl px-4 py-3 flex items-start gap-3 text-sm border ${
                    al.severity === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                      : 'bg-[#ebf6f0] border-[#c3e5d2] text-[#113524]'
                  }`}
                >
                  {al.severity === 'warning' ? (
                    <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-amber-600" />
                  ) : (
                    <Info className="h-4.5 w-4.5 shrink-0 mt-0.5 text-[#267349]" />
                  )}
                  <span className="leading-relaxed">{al.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="agri-card p-6 bg-gradient-to-br from-[#faf7ee] to-[#f4efe0] flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#ede6d2] text-[#6d5524] flex items-center justify-center shrink-0">
              <CloudOff className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#113524]">Weather &amp; Live Mandi Feed</h3>
              <p className="text-xs text-[#596d60] mt-1.5 leading-relaxed">{weatherNotice.message}</p>
            </div>
          </div>
          <span className="badge-amber w-fit">
            External Feed: Not Connected (No Fabricated Data)
          </span>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#113524]">Saved Plans: Cost vs Revenue vs Profit</h2>
              <p className="text-xs text-[#5b7163]">Values in INR (₹) from saved optimization / recommendation plans</p>
            </div>
            <Link to="/optimizer" className="no-print text-xs font-bold text-[#17472f] inline-flex items-center gap-1 hover:underline">
              Optimize <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {charts.planComparisonChart.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No saved crop plans yet"
              description="Run the Profit Optimizer to compare Greedy vs 0/1 Knapsack DP and save your first plan."
              action={
                <Link to="/optimizer" className="btn-primary text-xs px-4 py-2">
                  Open Optimizer
                </Link>
              }
            />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.planComparisonChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="cost" name="Est. Cost" fill="#c4542f" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="revenue" name="Est. Revenue" fill="#1e5c3b" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="profit" name="Net Profit" fill="#d98a1e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#113524]">Soil Nutrient History (N / P / K)</h2>
              <p className="text-xs text-[#5b7163]">Tracked across your saved soil test records (kg/ha)</p>
            </div>
            <Link to="/soil-advisor" className="no-print text-xs font-bold text-[#17472f] inline-flex items-center gap-1 hover:underline">
              Add Soil Test <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {charts.soilTrendChart.length === 0 ? (
            <EmptyState
              icon={Sprout}
              title="No soil test records yet"
              description="Log soil pH and N/P/K readings in the Soil & Fertilizer Advisor to track trends over time."
              action={
                <Link to="/soil-advisor" className="btn-primary text-xs px-4 py-2">
                  Analyze Soil
                </Link>
              }
            />
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.soilTrendChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5dfd0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line type="monotone" dataKey="N" name="Nitrogen (N)" stroke="#17472f" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="P" name="Phosphorus (P)" stroke="#d98a1e" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="K" name="Potassium (K)" stroke="#2c7fb8" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#113524]">Recent Marketplace Orders</h2>
            <Link to="/marketplace" className="no-print text-xs font-bold text-[#17472f] hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent.orders.length === 0 ? (
            <p className="text-sm text-[#5b7163]">No marketplace orders or enquiries yet.</p>
          ) : (
            <div className="divide-y divide-[#ece6d5]">
              {recent.orders.map((ord) => (
                <div key={ord._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold text-[#113524]">{ord.listingId?.crop || 'Produce Order'}</p>
                    <p className="text-xs text-[#5b7163]">
                      {ord.quantity} {ord.listingId?.unit || ''} @ ₹{ord.offeredPricePerUnit}/{ord.listingId?.unit || 'unit'}
                    </p>
                  </div>
                  <StatusPill status={ord.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="agri-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#113524]">Recent Equipment Rentals</h2>
            <Link to="/equipment" className="no-print text-xs font-bold text-[#17472f] hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recent.rentals.length === 0 ? (
            <p className="text-sm text-[#5b7163]">No machinery rental bookings yet.</p>
          ) : (
            <div className="divide-y divide-[#ece6d5]">
              {recent.rentals.map((ren) => (
                <div key={ren._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-semibold text-[#113524]">{ren.equipmentId?.title || 'Equipment Booking'}</p>
                    <p className="text-xs text-[#5b7163]">
                      {new Date(ren.startDate).toLocaleDateString()} – {new Date(ren.endDate).toLocaleDateString()} • ₹
                      {ren.totalEstimatedCost?.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <StatusPill status={ren.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
