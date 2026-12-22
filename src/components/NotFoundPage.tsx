import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { GrandviewCrest } from './GuestBrand';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-guest-bg text-guest-ink font-human px-6 py-16">
      <div className="w-full max-w-md text-center flex flex-col items-center gap-5">
        <GrandviewCrest className="w-12 h-12" />
        <div className="flex flex-col gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-guest-brass">
            Error 404
          </span>
          <h1 className="font-editorial text-[42px] sm:text-[50px] font-semibold leading-[1.05] tracking-[-0.02em] text-guest-ink">
            Page Not Found
          </h1>
          <p className="text-[15px] leading-[1.65] text-guest-ink-muted mt-1">
            The page you&apos;re looking for isn&apos;t available or may have moved. Let us guide
            you back to the Grandview homepage.
          </p>
        </div>

        <Link
          to="/"
          className="mt-2 inline-flex items-center justify-center gap-2 min-h-[46px] px-7 rounded-full bg-guest-forest text-guest-bg text-[14px] font-semibold hover:bg-guest-forest-hover transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Home</span>
        </Link>
      </div>
    </div>
  );
}
