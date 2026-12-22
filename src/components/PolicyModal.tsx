import { useEffect } from 'react';
import { X } from 'lucide-react';
import { POLICY_CONTENT } from '../data/hotelData';
import { PolicyType } from '../types';

interface PolicyModalProps {
  policyType: PolicyType;
  onClose: () => void;
}

export function PolicyModal({ policyType, onClose }: PolicyModalProps) {
  useEffect(() => {
    if (!policyType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [policyType, onClose]);

  if (!policyType) return null;

  const content = POLICY_CONTENT[policyType];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-surface-dim/85 p-3 sm:p-gutter-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <h3
              id="policy-modal-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {content.title}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {content.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-light-surface-container-low text-light-on-surface transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="py-gutter-md flex flex-col gap-gutter-md">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h4 className="font-title text-title-sm text-light-on-surface mb-1">
                {section.heading}
              </h4>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-gutter-md py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
