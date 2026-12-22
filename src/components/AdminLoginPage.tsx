import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { GrandviewCrest } from './GuestBrand';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your staff email address.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your staff password.');
      return;
    }
    setError(null);
    navigate('/admin');
  };

  return (
    <div className="min-h-screen flex flex-col bg-guest-bg text-guest-ink font-human">
      <header className="h-[76px] border-b border-guest-border bg-guest-bg/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-full flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 min-w-0">
            <GrandviewCrest className="w-8 h-8 sm:w-9 sm:h-9" />
            <span className="font-editorial text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] text-guest-ink whitespace-nowrap">
              Grandview Hotel &amp; Suites
            </span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-guest-ink-muted hover:text-guest-ink transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Website</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md rounded-2xl border border-guest-border bg-guest-surface shadow-[0_24px_56px_-28px_rgba(28,27,25,0.2)] p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-guest-forest-tint text-guest-forest flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-editorial text-[30px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink">
                Admin Sign In
              </h1>
              <p className="text-[13px] text-guest-ink-muted">
                Authorized Grandview staff &amp; operations team
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div>
              <label
                htmlFor="admin-login-email"
                className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
              >
                Staff Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="a.mercer@grandview.hotel"
                className="w-full min-h-[46px] rounded-xl border border-guest-border bg-guest-bg px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className="w-full min-h-[46px] rounded-xl border border-guest-border bg-guest-bg px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-[#F2C6C6] bg-[#FDECEC] px-3.5 py-2.5 text-[13px] text-[#6E1919]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Sign In to Admin Panel</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-guest-border text-center">
            <p className="text-[12px] text-guest-ink-subtle">
              Internal ERP access is managed by hotel administration.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
