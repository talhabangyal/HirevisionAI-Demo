'use client';

export default function CtaBanner({ onOpenDemo }) {
  return (
    <section className="w-full py-12 sm:py-16 bg-white">
      <div className="w-full mx-auto px-6 sm:px-8 lg:px-12">
        
        {/* Blue Gradient Banner Card with Wavy Lines */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#1646E5] via-[#1A50EE] to-[#2563EB] px-8 py-14 sm:py-16 text-center text-white shadow-[0_20px_50px_rgba(22,70,229,0.3)]">
          
          {/* Subtle 3D Flowing Background Ribbons */}
          <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
            <svg
              className="w-full h-full object-cover"
              viewBox="0 0 1000 300"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M -100 220 C 200 120, 400 320, 700 160 C 900 60, 1100 240, 1200 180"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M -100 240 C 200 140, 400 340, 700 180 C 900 80, 1100 260, 1200 200"
                stroke="#60A5FA"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M -100 260 C 200 160, 400 360, 700 200 C 900 100, 1100 280, 1200 220"
                stroke="#A855F7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Heading with highlighted orange word */}
          <h2 className="relative z-10 text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white max-w-2xl mx-auto leading-snug">
            Want to know more about how our technology is{' '}
            <span className="text-[#FF5412] inline-block font-extrabold">
              helping
            </span>{' '}
            Enterprises and Talent Teams?
          </h2>

          {/* Action Button */}
          <div className="relative z-10 mt-8 flex justify-center">
            <button
              onClick={() => onOpenDemo('bottom-banner')}
              className="bg-white hover:bg-slate-50 text-[#1646E5] font-semibold text-xs sm:text-sm px-8 py-3 rounded-md shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              Book a call
            </button>
          </div>

        </div>

      </div>
    </section>
  );
}
