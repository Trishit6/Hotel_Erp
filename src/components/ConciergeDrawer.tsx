import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Phone, Send, X } from 'lucide-react';

interface ConciergeMessage {
  id: string;
  sender: 'host' | 'guest';
  author: string;
  text: string;
  time: string;
}

interface ConciergeDrawerProps {
  open: boolean;
  onClose: () => void;
  context?: 'portal' | 'public';
  guestName?: string;
  roomLabel?: string;
  initialPrompt?: string;
}

const QUICK_PROMPTS_PORTAL = [
  'Could I request late checkout tomorrow?',
  'Extra warm towels and citrus tea, please',
  'Confirm my airport sedan pickup time',
  'Recommend a quiet coastal dinner spot',
];

const QUICK_PROMPTS_PUBLIC = [
  'I would love help choosing a suite',
  'Ask about airport chauffeur pickup',
  'Arrange early arrival or champagne setup',
  'Questions about harbor dining menus',
];

function nowTimeLabel(): string {
  try {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return 'Just now';
  }
}

export function ConciergeDrawer({
  open,
  onClose,
  context = 'portal',
  guestName,
  roomLabel,
  initialPrompt = '',
}: ConciergeDrawerProps) {
  const hostGreeting =
    context === 'portal'
      ? `Good evening${guestName ? `, ${guestName.split(' ')[0]}` : ''}. I'm Clara at the Grandview host desk${roomLabel ? ` — here for ${roomLabel}` : ''}. How may we make tonight more comfortable?`
      : `Welcome to Grandview Hotel & Suites. I'm Clara, your host in the Harbor District. Tell us about your upcoming dates, suite preferences, or arrival plans.`;

  const [messages, setMessages] = useState<ConciergeMessage[]>([
    {
      id: 'welcome',
      sender: 'host',
      author: 'Clara · Lead Host',
      text: hostGreeting,
      time: 'Online now',
    },
  ]);
  const [draft, setDraft] = useState(initialPrompt);

  useEffect(() => {
    if (!open) return;
    if (initialPrompt) {
      setDraft(initialPrompt);
    }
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
  }, [open, initialPrompt, onClose]);

  if (!open) return null;

  const quickPrompts = context === 'portal' ? QUICK_PROMPTS_PORTAL : QUICK_PROMPTS_PUBLIC;

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const guestMsg: ConciergeMessage = {
      id: `g-${Date.now()}`,
      sender: 'guest',
      author: guestName?.split(' ')[0] || 'You',
      text: trimmed,
      time: nowTimeLabel(),
    };
    const replyMsg: ConciergeMessage = {
      id: `h-${Date.now() + 1}`,
      sender: 'host',
      author: 'Clara · Lead Host',
      text:
        context === 'portal'
          ? `Of course — I've noted "${trimmed}" and shared it with our floor host team. We'll follow up directly within a few minutes.`
          : `Thank you for reaching out. Our host team has received "${trimmed}" and is delighted to tailor your stay. You can also reserve anytime directly on this page.`,
      time: 'Just now',
    };
    setMessages((prev) => [...prev, guestMsg, replyMsg]);
    setDraft('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(draft);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="24/7 Concierge"
      className="fixed inset-0 z-50 flex justify-end bg-guest-ink/35 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md h-dvh bg-guest-surface border-l border-guest-border shadow-2xl flex flex-col font-human animate-drawer-in pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-guest-border flex items-center justify-between gap-4 bg-guest-bg/70">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="concierge-dot-pulse absolute inline-flex h-full w-full rounded-full bg-[#2E7D5B]" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#2E7D5B]" />
              </span>
              <h2 className="font-editorial text-[24px] font-semibold leading-tight tracking-[-0.02em] text-guest-ink">
                24/7 Concierge
              </h2>
            </div>
            <p className="text-[13px] text-guest-ink-muted mt-0.5">
              Clara &amp; the Harbor Host Desk · Typically replies in under 2 mins
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close concierge drawer"
            className="w-10 h-10 rounded-full border border-guest-border bg-guest-surface text-guest-ink hover:bg-guest-sand inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Direct Call Bar */}
        <div className="px-6 py-3 bg-guest-sand/70 border-b border-guest-border flex items-center justify-between gap-3 text-[13px]">
          <span className="text-guest-ink-muted">Prefer to speak directly?</span>
          <a
            href="tel:+14155550192"
            className="inline-flex items-center gap-1.5 font-medium text-guest-forest hover:underline whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5" aria-hidden="true" />
            +1 (415) 555-0192
          </a>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[88%] ${
                msg.sender === 'guest' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <span className="text-[11px] font-medium text-guest-ink-subtle mb-1 px-1">
                {msg.author} · {msg.time}
              </span>
              <div
                className={`rounded-2xl px-4 py-3 text-[14px] leading-relaxed ${
                  msg.sender === 'guest'
                    ? 'bg-guest-forest text-guest-bg rounded-br-sm'
                    : 'bg-guest-bg border border-guest-border text-guest-ink rounded-bl-sm'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Quick prompts */}
          <div className="pt-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-guest-ink-subtle mb-2">
              Quick Requests
            </p>
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="text-left px-3 py-2 rounded-full border border-guest-border bg-guest-bg text-[12px] text-guest-ink hover:bg-guest-sand hover:border-guest-brass/60 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="px-6 py-4 border-t border-guest-border bg-guest-bg/60 flex items-center gap-2.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a note to your host..."
            aria-label="Message concierge"
            className="flex-1 min-w-0 min-h-[44px] rounded-full border border-guest-border bg-guest-surface px-4 text-[14px] text-guest-ink placeholder:text-guest-ink-subtle focus:outline-none focus:border-guest-forest focus:ring-1 focus:ring-guest-forest"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="w-11 h-11 rounded-full bg-guest-forest text-guest-bg hover:bg-guest-forest-hover disabled:opacity-40 inline-flex items-center justify-center transition-colors shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </aside>
    </div>,
    document.body
  );
}
