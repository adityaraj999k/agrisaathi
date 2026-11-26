import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wheat, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LanguageSwitcher } from '../components/ui/UiKit';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('farmer@agrisaathi.in');
  const [password, setPassword] = useState('Demo@1234');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(identifier, password);
      addToast(`Welcome back, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f3ea] flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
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
            <h1 className="font-display text-2xl font-bold text-[#143322]">Sign in to your account</h1>
            <p className="text-sm text-[#566d5e] mt-1">Access your plots, crop plans, marketplace & rentals.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1.5">
                Email or Phone Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="farmer@agrisaathi.in or 9876500001"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white focus:outline-none focus:ring-2 focus:ring-[#1b5e3f]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#465e50] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6ceb8] bg-white focus:outline-none focus:ring-2 focus:ring-[#1b5e3f]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#14452f] hover:bg-[#0f3322] text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-xl bg-[#f4f0e4] p-3 text-xs text-[#4a6152] space-y-1">
            <p className="font-semibold text-[#143322]">Quick Demo Credentials (Password: Demo@1234):</p>
            <p>Farmer: <code>farmer@agrisaathi.in</code></p>
            <p>Buyer: <code>buyer@agrisaathi.in</code> • Owner: <code>owner@agrisaathi.in</code></p>
          </div>

          <p className="text-center text-sm text-[#566d5e]">
            New to AgriSaathi?{' '}
            <Link to="/register" className="font-semibold text-[#14452f] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
