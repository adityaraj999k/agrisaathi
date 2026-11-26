import { useEffect, useState } from 'react';
import { Users, Store, Tractor, Sprout } from 'lucide-react';
import { apiRequest } from '../services/api';
import { useToast } from '../context/ToastContext';
import { LoadingCards, PageHeader, StatCard, StatusPill } from '../components/ui/UiKit';

export default function AdminPage() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiRequest('/admin/overview')
      .then(setData)
      .catch((err) => addToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleUser = async (id) => {
    try {
      await apiRequest(`/admin/users/${id}/toggle`, { method: 'PATCH' });
      addToast('User status updated.');
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const moderateListing = async (id, status) => {
    try {
      await apiRequest(`/admin/listings/${id}/moderate`, {
        method: 'PATCH',
        body: { status, moderationNote: `Moderated by admin (${status})` },
      });
      addToast(`Listing updated to ${status}.`);
      load();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Administrator Console" subtitle="Platform users, marketplace moderation, and crop reference catalog." />
        <LoadingCards count={4} />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Admin Governance"
        title="Platform Administration Console"
        subtitle="Manage user access, moderate marketplace listings, and inspect curated crop reference baselines."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Registered Users" value={data.stats.users} icon={Users} tone="forest" />
        <StatCard label="Produce Listings" value={data.stats.listings} sublabel={`${data.stats.orders} total orders`} icon={Store} tone="amber" />
        <StatCard label="Machinery Fleet" value={data.stats.equipment} sublabel={`${data.stats.rentals} bookings`} icon={Tractor} tone="sage" />
        <StatCard label="Curated Crops" value={data.stats.crops} icon={Sprout} tone="clay" />
      </div>

      {/* Users Table */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#143322]">Users & Roles</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#e2dac5] text-xs uppercase text-[#5b7163]">
                <th className="py-2">Name</th>
                <th className="py-2">Email / Phone</th>
                <th className="py-2">Role</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ece6d5]">
              {data.users.map((u) => (
                <tr key={u._id}>
                  <td className="py-2.5 font-semibold">{u.name}</td>
                  <td className="py-2.5 text-xs text-[#5b7163]">{u.email || u.phone}</td>
                  <td className="py-2.5 capitalize">{u.role.replace('_', ' ')}</td>
                  <td className="py-2.5">
                    <StatusPill status={u.isActive ? 'active' : 'paused'} />
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      onClick={() => toggleUser(u._id)}
                      className="px-3 py-1 rounded-lg border border-[#d6ceb8] text-xs font-semibold hover:bg-[#f2ede0]"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Marketplace Moderation */}
      <div className="agri-card p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#143322]">Marketplace Moderation</h2>
        <div className="space-y-3">
          {data.listings.map((l) => (
            <div key={l._id} className="rounded-xl border border-[#e2dac5] bg-[#faf7ee] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-sm text-[#143322]">
                  {l.crop} ({l.quantityRemaining} {l.unit} @ ₹{l.price})
                </p>
                <p className="text-xs text-[#5b7163]">Seller: {l.sellerId?.name} • Region: {l.region}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={l.status} />
                <button
                  onClick={() => moderateListing(l._id, 'active')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                >
                  Approve
                </button>
                <button
                  onClick={() => moderateListing(l._id, 'removed')}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
