import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wheat, ArrowRight, ShieldCheck } from 'lucide-react';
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
    <div className="min-h-screen gradient-hero flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#17472f] to-[#0d2b1a] text-[#f0ad42] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Wheat className="h-5.5 w-5.5" />
            </div>
            <span className="font-display text-xl font-bold text-[#113524]">AgriSaathi</span>
          </Link>
          <LanguageSwitcher compact />
        </div>

        <div className="agri-card p-7 sm:p-8 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#113524]">Sign in to your account</h1>
            <p className="text-sm text-[#566d5e] mt-1">Access your plots, crop plans, marketplace &amp; rentals.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="agri-label">Email or Phone Number</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="farmer@agrisaathi.in or 9876500001"
                className="agri-input"
              />
            </div>

            <div>
              <label className="agri-label">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="agri-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-3"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-xl bg-[#f4efe0] border border-[#e6e0ce] p-3.5 text-xs text-[#4a6152] space-y-1.5">
            <p className="font-bold text-[#113524] flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#267349]" />
              Quick Demo Credentials (Password: Demo@1234)
            </p>
            <p>Farmer: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#ddd5bc]">farmer@agrisaathi.in</code></p>
            <p>
              Buyer: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#ddd5bc]">buyer@agrisaathi.in</code> •{' '}
              Owner: <code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[#ddd5bc]">owner@agrisaathi.in</code>
            </p>
          </div>

          <p className="text-center text-sm text-[#566d5e]">
            New to AgriSaathi?{' '}
            <Link to="/register" className="font-semibold text-[#17472f] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
