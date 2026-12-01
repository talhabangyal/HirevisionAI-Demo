'use client';

import { useEffect } from 'react';
import { Icon } from '@iconify/react';

export default function DeleteConfirmModal({
  isOpen,
  title = 'Confirm Deletion',
  description = 'Are you sure you want to permanently delete this item? This action cannot be undone.',
  confirmLabel = 'Delete',
  loading = false,
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      onClick={() => {
        if (!loading) onCancel?.();
      }}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
              <Icon icon="solar:trash-bin-trash-bold" className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 id="delete-confirm-title" className="text-base font-black text-slate-900">
                {title}
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{description}</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm flex items-center gap-2 cursor-pointer"
            >
              {loading && (
                <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              <span>{loading ? 'Deleting...' : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
