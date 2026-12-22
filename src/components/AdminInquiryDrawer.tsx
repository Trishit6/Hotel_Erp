import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, ChevronDown, Mail, Phone, Send, X } from 'lucide-react';

export type AdminRequestType =
  | 'Stay Inquiry'
  | 'Private Dining'
  | 'Chauffeur Request'
  | 'Portal Access'
  | 'General Question';

export const ADMIN_REQUEST_TYPES: AdminRequestType[] = [
  'Stay Inquiry',
  'Private Dining',
  'Chauffeur Request',
  'Portal Access',
  'General Question',
];

interface AdminInquiryDrawerProps {
  open: boolean;
  onClose: () => void;
  initialRequestType?: AdminRequestType;
  initialMessage?: string;
}

export function AdminInquiryDrawer({
  open,
  onClose,
  initialRequestType = 'Stay Inquiry',
  initialMessage = '',
}: AdminInquiryDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [requestType, setRequestType] = useState<AdminRequestType>(initialRequestType);
  const [message, setMessage] = useState(initialMessage);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setRequestType(initialRequestType);
    setMessage(initialMessage);
    setError(null);
    setSubmitted(false);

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
  }, [open, initialRequestType, initialMessage, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!contact.trim()) {
      setError('Please provide an email address or phone number.');
      return;
    }
    if (!message.trim()) {
      setError('Please share a brief message so our team can assist you.');
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const handleSendAnother = () => {
    setFullName('');
    setContact('');
    setRequestType(initialRequestType);
    setMessage('');
    setError(null);
    setSubmitted(false);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-inquiry-title"
      className="fixed inset-0 z-50 flex justify-end bg-guest-ink/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md h-dvh bg-guest-surface border-l border-guest-border shadow-2xl flex flex-col font-human animate-drawer-in pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-guest-border flex items-start justify-between gap-4 bg-guest-bg/75">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-guest-brass">
              <Mail className="w-3 h-3" aria-hidden="true" />
              Front Desk &amp; Admin
            </span>
            <h2
              id="admin-inquiry-title"
              className="font-editorial text-[26px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink mt-1"
            >
              Direct Request to Hotel Admin
            </h2>
            <p className="text-[13px] text-guest-ink-muted mt-1 leading-relaxed">
              Every reservation, dining arrangement, and transfer is handled personally by our team.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin inquiry drawer"
            className="w-10 h-10 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Direct Desk Line */}
        <div className="px-6 py-3 bg-guest-sand/70 border-b border-guest-border flex items-center justify-between gap-3 text-[13px]">
          <span className="text-guest-ink-muted">Prefer to call our desk?</span>
          <a
            href="tel:+14155550192"
            className="inline-flex items-center gap-1.5 font-medium text-guest-forest hover:underline whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            +1 (415) 555-0192
          </a>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {submitted ? (
            <div className="h-full flex flex-col justify-center items-center text-center gap-5 py-8">
              <div className="w-14 h-14 rounded-full bg-guest-forest-tint text-guest-forest flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-2 max-w-xs">
                <h3 className="font-editorial text-[28px] font-semibold tracking-[-0.02em] text-guest-ink">
                  Request Received
                </h3>
                <p className="text-[14px] leading-[1.65] text-guest-ink-muted">
                  Your request has been sent directly to our Admin &amp; Front Desk team. We will
                  reach out to you shortly.
                </p>
              </div>

              <div className="w-full rounded-2xl border border-guest-border bg-guest-bg/70 p-4 text-left text-[13px] flex flex-col gap-1.5">
                <div className="flex justify-between gap-3">
                  <span className="text-guest-ink-subtle">Request Type</span>
                  <span className="font-medium text-guest-ink">{requestType}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-guest-ink-subtle">Name</span>
                  <span className="font-medium text-guest-ink truncate">{fullName}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-guest-ink-subtle">Contact</span>
                  <span className="font-medium text-guest-ink truncate">{contact}</span>
                </div>
              </div>

              <div className="w-full flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[46px] rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors"
                >
                  Done
                </button>
                <button
                  type="button"
                  onClick={handleSendAnother}
                  className="w-full min-h-[44px] rounded-full border border-guest-border bg-guest-surface text-guest-ink text-[13px] font-medium hover:bg-guest-sand transition-colors"
                >
                  Send Another Request
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div>
                <label
                  htmlFor="admin-req-name"
                  className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="admin-req-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full min-h-[46px] rounded-xl border border-guest-border bg-guest-bg px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-req-contact"
                  className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
                >
                  Email or Phone
                </label>
                <input
                  id="admin-req-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="elena@example.com or +1 (415) 555-0148"
                  className="w-full min-h-[46px] rounded-xl border border-guest-border bg-guest-bg px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-req-type"
                  className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
                >
                  Request Type
                </label>
                <div className="relative">
                  <select
                    id="admin-req-type"
                    value={requestType}
                    onChange={(e) => setRequestType(e.target.value as AdminRequestType)}
                    className="w-full min-h-[46px] appearance-none rounded-xl border border-guest-border bg-guest-bg pl-4 pr-10 text-[14px] text-guest-ink focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
                  >
                    {ADMIN_REQUEST_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-guest-ink-subtle"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-req-message"
                  className="block text-[12px] font-semibold uppercase tracking-[0.1em] text-guest-ink-subtle mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="admin-req-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your preferred dates, suite interest, dining notes, or flight details..."
                  className="w-full rounded-xl border border-guest-border bg-guest-bg px-4 py-3 text-[14px] leading-relaxed text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest resize-y"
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
                className="mt-2 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send Request to Admin</span>
              </button>

              <p className="text-[12px] text-center text-guest-ink-subtle leading-relaxed pt-1">
                No online booking or payment is collected on this website. Our Front Desk will
                confirm availability and details with you directly.
              </p>
            </form>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
}
