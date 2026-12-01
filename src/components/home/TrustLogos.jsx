'use client';

const PARTNERS = [
  {
    id: 'bell',
    render: () => (
      <div className="flex items-center gap-1.5 font-bold text-xl sm:text-2xl text-slate-700 tracking-tight font-serif italic select-none">
        Bell
      </div>
    ),
  },
  {
    id: 'att',
    render: () => (
      <div className="flex items-center gap-1.5 font-bold text-lg sm:text-xl text-slate-700 tracking-wide select-none">
        <svg className="w-5 h-5 text-slate-700" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M 6 12 Q 12 6, 18 12 Q 12 18, 6 12" fill="currentColor" />
        </svg>
        <span>AT&amp;T</span>
      </div>
    ),
  },
  {
    id: 'verizon',
    render: () => (
      <div className="flex items-center font-bold text-lg sm:text-xl text-slate-800 tracking-tight font-sans select-none">
        <span>verizon</span>
        <span className="text-[#FF5412] text-xl font-black">✓</span>
      </div>
    ),
  },
  {
    id: 'vodafone',
    render: () => (
      <div className="flex items-center gap-1.5 font-semibold text-lg sm:text-xl text-slate-700 font-sans select-none">
        <div className="w-5 h-5 rounded-full border-2 border-slate-700 flex items-center justify-center text-xs font-bold">
          ,
        </div>
        <span>vodafone</span>
      </div>
    ),
  },
  {
    id: 'tmobile',
    render: () => (
      <div className="flex items-center font-black text-2xl text-slate-700 tracking-wider select-none">
        T<span className="text-sm font-normal">··</span>
      </div>
    ),
  },
  {
    id: 'orange',
    render: () => (
      <div className="flex items-center gap-1 font-bold text-base sm:text-lg bg-slate-800 text-white px-2.5 py-1 rounded-xs select-none">
        orange
      </div>
    ),
  },
];

function LogoTrackSet({ prefix, ariaHidden = false }) {
  return (
    <div
      className="flex shrink-0 items-center gap-12 sm:gap-16 lg:gap-24 pr-12 sm:pr-16 lg:pr-24"
      aria-hidden={ariaHidden}
    >
      {PARTNERS.map((partner) => (
        <div
          key={`${prefix}-${partner.id}`}
          className="shrink-0 opacity-70 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-300"
        >
          {partner.render()}
        </div>
      ))}
    </div>
  );
}

export default function TrustLogos() {
  return (
    <section className="w-full py-12 bg-white border-t border-b border-slate-100 overflow-hidden">
      <div className="w-full mx-auto px-6 sm:px-8 lg:px-12 text-center">
        {/* Subtitle */}
        <p className="text-xs sm:text-[13px] font-medium text-slate-500 tracking-wide mb-8">
          Trusted by enterprise and talent industry leaders
        </p>

        {/* Smooth Infinite Marquee Slider */}
        <div
          className="relative w-full overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          }}
        >
          <div className="animate-hv-marquee items-center py-1">
            <LogoTrackSet prefix="primary" />
            <LogoTrackSet prefix="duplicate" ariaHidden />
          </div>
        </div>
      </div>
    </section>
  );
}
