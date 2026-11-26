import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wheat, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LanguageSwitcher } from '../components/ui/UiKit';

export default function RegisterPage() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'farmer',
    language: 'en',
    region: 'Punjab',
    villageOrDistrict: '',
    shareExactLocation: false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      addToast(`Account created! Welcome, ${user.name}.`);
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f3ea] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-[#14452f] text-[#f0ad42] flex items-center justify-center">
              <Wheat className="h-6 w-6" />
            </div>
            <span className="font-display text-xl font-bold text-[#143322]">AgriSaathi</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="agri-card p-7 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#143322]">Create your AgriSaathi account</h1>
            <p className="text-sm text-[#566d5e] mt-1">Choose your role and regional preferences.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Gurpreet Kaur"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                >
                  <option value="farmer">Farmer</option>
                  <option value="buyer">Buyer / Retailer</option>
                  <option value="equipment_owner">Equipment Owner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">Password *</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">State / Region</label>
                <input
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  placeholder="Punjab, Haryana, MP..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1">District / Block (Optional)</label>
                <input
                  value={form.villageOrDistrict}
                  onChange={(e) => setForm({ ...form, villageOrDistrict: e.target.value })}
                  placeholder="Approximate area"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-[#4a6152]">
              <input
                type="checkbox"
                checked={form.shareExactLocation}
                onChange={(e) => setForm({ ...form, shareExactLocation: e.target.checked })}
                className="rounded border-[#cfc6ad]"
              />
              <span>Allow showing full district/village text on marketplace listings (unchecked keeps approximate label).</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#14452f] hover:bg-[#0f3322] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-sm text-[#566d5e]">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#14452f] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
