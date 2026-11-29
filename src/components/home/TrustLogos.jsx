'use client';

export default function TrustLogos() {
  const partners = [
    { name: 'Bell', symbol: 'Bell' },
    { name: 'AT&T', symbol: 'AT&T' },
    { name: 'Verizon', symbol: 'verizon' },
    { name: 'Vodafone', symbol: 'vodafone' },
    { name: 'T-Mobile', symbol: 'T' },
    { name: 'Orange', symbol: 'orange' },
  ];

  return (
    <section className="w-full py-12 bg-white border-t border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 text-center">
        
        {/* Subtitle */}
        <p className="text-xs sm:text-[13px] font-medium text-slate-500 tracking-wide mb-8">
          Trusted by enterprise and talent industry leaders
        </p>

        {/* Logos Flex Row */}
        <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 lg:gap-18 opacity-70 grayscale hover:grayscale-0 transition-all duration-300">
          
          {/* Bell Logo Style */}
          <div className="flex items-center gap-1.5 font-bold text-xl sm:text-2xl text-slate-700 tracking-tight font-serif italic">
            Bell
          </div>

          {/* AT&T Logo Style */}
          <div className="flex items-center gap-1.5 font-bold text-lg sm:text-xl text-slate-700 tracking-wide">
            <svg className="w-5 h-5 text-slate-700" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
              <path d="M 6 12 Q 12 6, 18 12 Q 12 18, 6 12" fill="currentColor" />
            </svg>
            <span>AT&T</span>
          </div>

          {/* Verizon Style */}
          <div className="flex items-center font-bold text-lg sm:text-xl text-slate-800 tracking-tight font-sans">
            <span>verizon</span>
            <span className="text-[#FF5412] text-xl font-black">✓</span>
          </div>

          {/* Vodafone Style */}
          <div className="flex items-center gap-1.5 font-semibold text-lg sm:text-xl text-slate-700 font-sans">
            <div className="w-5 h-5 rounded-full border-2 border-slate-700 flex items-center justify-center text-xs font-bold">
              ,
            </div>
            <span>vodafone</span>
          </div>

          {/* T-Mobile Style */}
          <div className="flex items-center font-black text-2xl text-slate-700 tracking-wider">
            T<span className="text-sm font-normal">··</span>
          </div>

          {/* Orange Style */}
          <div className="flex items-center gap-1 font-bold text-base sm:text-lg text-slate-700 bg-slate-800 text-white px-2.5 py-1 rounded-xs">
            orange
          </div>

        </div>

      </div>
    </section>
  );
}
