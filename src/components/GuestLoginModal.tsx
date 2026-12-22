import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { KeyRound, X } from 'lucide-react';
import { GrandviewCrest } from './GuestBrand';

interface GuestLoginModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  onContactAdmin: () => void;
}

export function GuestLoginModal({
  open,
  onClose,
  onLoginSuccess,
  onContactAdmin,
}: GuestLoginModalProps) {
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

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
    onClose();
    onLoginSuccess();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-login-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-guest-ink/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-guest-border bg-guest-surface shadow-2xl p-6 sm:p-8 font-human animate-surface-in max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 min-w-0">
            <GrandviewCrest className="w-9 h-9" />
            <div>
              <h2
                id="guest-login-title"
                className="font-editorial text-[26px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink"
              >
                Guest Login
              </h2>
              <p className="text-[12.5px] text-guest-ink-muted">
                For pre-approved, checked-in guests only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guest login"
            className="w-9 h-9 rounded-full border border-guest-border bg-guest-bg text-guest-ink hover:bg-guest-sand inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label
              htmlFor="guest-login-email"
              className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
            >
              Registered Email
            </label>
            <input
              id="guest-login-email"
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
              htmlFor="guest-login-code"
              className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
            >
              Front Desk Access Code
            </label>
            <input
              id="guest-login-code"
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
            className="mt-1 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>Sign In to Guest Portal</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-guest-border rounded-b-xl">
          <p className="text-[12.5px] leading-relaxed text-guest-ink-muted text-center">
            Guest Portal access is provisioned by our Front Desk upon check-in. Need assistance?{' '}
            <button
              type="button"
              onClick={() => {
                onClose();
                onContactAdmin();
              }}
              className="font-semibold text-guest-forest hover:underline underline-offset-4"
            >
              Contact Admin
            </button>
            .
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
