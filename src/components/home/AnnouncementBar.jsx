'use client';

export default function AnnouncementBar({ onOpenDemo }) {
  return (
    <div className="w-full bg-white pt-2.5 pb-1 text-center border-b border-slate-100">
      <p className="text-[11px] sm:text-xs text-slate-500 font-medium tracking-wide">
        Meet us at{' '}
        <button 
          onClick={onOpenDemo}
          className="text-[#1646E5] font-semibold underline decoration-1 underline-offset-2 hover:text-[#1238BE] transition-colors cursor-pointer"
        >
          HR Tech World 2026
        </button>
        , San Francisco, 15th October 2026
      </p>
    </div>
  );
}
