'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';

export default function DesktopPowerExitButton({ alwaysShow = false }) {
  const [visible, setVisible] = useState(alwaysShow);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (alwaysShow) {
      setVisible(true);
      return;
    }
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const isDesktop =
        sp.get('client') === 'desktop' ||
        sessionStorage.getItem('hv_desktop_client') === '1';
      if (isDesktop) {
        sessionStorage.setItem('hv_desktop_client', '1');
        setVisible(true);
      }
    }
  }, [alwaysShow]);

  if (!visible) return null;

  const handleCloseApp = () => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // ignore
    }
    try {
      window.close();
    } catch {
      // ignore
    }
    setConfirmOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        title="Close Desktop Application (Developed by HireVision AI)"
        aria-label="Close Desktop Application"
        className="fixed bottom-5 right-5 z-[90] w-12 h-12 rounded-full bg-slate-900 hover:bg-red-600 text-white border-2 border-slate-700 hover:border-red-400 shadow-2xl flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
      >
        <Icon icon="solar:power-bold" className="w-6 h-6" />
      </button>

      {confirmOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-3xl bg-white text-slate-900 p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <Icon icon="solar:power-bold" className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Close Desktop Application?
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Developed by HireVision AI
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              This will exit the HireVision AI Lockdown window. If an active interview is running, make sure your responses are submitted first.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCloseApp}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Close App
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
