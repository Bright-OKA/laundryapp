import React from 'react';
import { ToastMessage } from '../types/luxewash';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconName =
          toast.tone === 'success'
            ? 'check_circle'
            : toast.tone === 'warning'
              ? 'info'
              : toast.tone === 'error'
                ? 'error'
                : 'notifications_active';
        const iconColor =
          toast.tone === 'success'
            ? 'text-tertiary-fixed'
            : toast.tone === 'error'
              ? 'text-error-container'
              : 'text-tertiary-fixed';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-inverse-surface text-inverse-on-surface rounded-DEFAULT px-4 py-3 shadow-2xl flex items-start gap-3 transition-all duration-200 border border-white/10"
          >
            <span className={`material-symbols-outlined text-[20px] shrink-0 mt-0.5 ${iconColor}`}>
              {iconName}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight text-white">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-inverse-on-surface/80 mt-0.5 leading-snug">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-inverse-on-surface/60 hover:text-white transition-colors shrink-0 p-0.5"
              aria-label="Dismiss notification"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
