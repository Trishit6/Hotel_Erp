import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { modalBackdrop, modalPanel } from '../motion';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Tailwind max-width class for the panel, e.g. `max-w-md` or `max-w-2xl`. */
  maxWidth?: string;
  children: React.ReactNode;
}

/**
 * Shared animated dialog: blurred-dimmed backdrop fades, panel rises + scales.
 * Mounts/unmounts through AnimatePresence so exits play before unmount.
 */
export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  maxWidth = 'max-w-lg',
  children,
}) => (
  <AnimatePresence>
    {open && (
      <motion.div
        key="admin-modal-backdrop"
        variants={modalBackdrop}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-gutter-md"
        onClick={onClose}
      >
        <motion.div
          key="admin-modal-panel"
          variants={modalPanel}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="dialog"
          aria-modal="true"
          className={`bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md w-full ${maxWidth} p-gutter-lg shadow-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto`}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

/** Compact client-side pager for large demo tables. */
export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  if (total === 0) return null;
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(total, safePage * pageSize);

  const buttonClass =
    'inline-flex items-center justify-center w-7 h-7 rounded border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40 disabled:cursor-not-allowed hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors';

  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
      <span className="tabular-nums">
        Showing {start}–{end} of {total}
      </span>
      <div className="flex items-center gap-gutter-xs">
        <button
          type="button"
          aria-label="Previous page"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className={buttonClass}
        >
          <span className="material-symbols-outlined text-title-md">chevron_left</span>
        </button>
        <span className="px-gutter-sm font-label text-label-md tabular-nums">
          Page {safePage} / {totalPages}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className={buttonClass}
        >
          <span className="material-symbols-outlined text-title-md">chevron_right</span>
        </button>
      </div>
    </div>
  );
};
