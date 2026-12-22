import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound } from 'lucide-react';
import { GrandviewCrest } from './GuestBrand';

interface GuestLoginPageProps {
  onLoginSuccess?: () => void;
}

export function GuestLoginPage({ onLoginSuccess }: GuestLoginPageProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter the email registered with our Front Desk.');
      return;
    }
    if (!accessCode.trim()) {
      setError('Please enter the access code provided upon check-in.');
      return;
    }
    setError(null);
    onLoginSuccess?.();
    navigate('/portal');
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
            <GrandviewCrest className="w-10 h-10" />
            <div>
              <h1 className="font-editorial text-[30px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink">
                Guest Login
              </h1>
              <p className="text-[13px] text-guest-ink-muted">
                For pre-approved, checked-in guests only
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div>
              <label
                htmlFor="portal-login-email"
                className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
              >
                Registered Email
              </label>
              <input
                id="portal-login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena.rostova@example.com"
                className="w-full min-h-[46px] rounded-xl border border-guest-border bg-guest-bg px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
              />
            </div>

            <div>
              <label
                htmlFor="portal-login-code"
                className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
              >
                Front Desk Access Code
              </label>
              <input
                id="portal-login-code"
                type="password"
                autoComplete="current-password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Provided upon check-in"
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
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              <span>Sign In to Guest Portal</span>
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-guest-border">
            <p className="text-[12.5px] leading-relaxed text-guest-ink-muted text-center">
              Guest Portal access is provisioned by our Front Desk upon check-in. Need assistance?{' '}
              <Link
                to="/contact"
                className="font-semibold text-guest-forest hover:underline underline-offset-4"
              >
                Contact Admin
              </Link>
              .
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
