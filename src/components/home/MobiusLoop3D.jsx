'use client';

export default function MobiusLoop3D({ className = '' }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Floor Shadow */}
      <div 
        className="absolute -bottom-8 w-60 sm:w-72 h-10 bg-slate-400/25 rounded-[100%] blur-xl transform scale-y-50"
        aria-hidden="true"
      />

      {/* 3D Folded Triangular Ribbon Loop */}
      <div className="relative animate-float-gentle">
        <svg
          viewBox="0 0 420 400"
          className="w-[280px] sm:w-[340px] lg:w-[380px] h-auto overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="mobiusNeonGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="35%" stopColor="#7C3AED" />
              <stop offset="70%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            <linearGradient id="mobiusNeonGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="40%" stopColor="#6366F1" />
              <stop offset="80%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>

            <linearGradient id="mobiusShineRef" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            <filter id="mobiusShadowFilter" x="-15%" y="-15%" width="135%" height="135%">
              <feDropShadow dx="6" dy="16" stdDeviation="12" floodColor="#1E1B4B" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Isometric Perspective Triangular Ring */}
          <g filter="url(#mobiusShadowFilter)" transform="translate(15, 10)">
            {/* 10 Layered Tubes simulating the 3D folded triangular ring */}
            {Array.from({ length: 10 }).map((_, i) => {
              const offset = i * 4.2;
              const opacity = 0.82 + (i / 10) * 0.18;
              const strokeW = 6.2;

              return (
                <g key={i} transform={`translate(${offset * 0.7}, ${-offset * 0.7})`}>
                  {/* Outer rounded triangle path with twist */}
                  <path
                    d="M 210 50 
                       C 280 50, 360 130, 370 200
                       C 380 270, 320 330, 250 340
                       C 170 350, 70 320, 50 250
                       C 30 170, 90 70, 160 55
                       C 180 50, 195 50, 210 50 Z"
                    stroke={i % 2 === 0 ? "url(#mobiusNeonGrad1)" : "url(#mobiusNeonGrad2)"}
                    strokeWidth={strokeW}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    opacity={opacity}
                  />

                  {/* Inner loop contour */}
                  <path
                    d="M 210 115
                       C 255 115, 305 160, 310 205
                       C 315 250, 275 285, 230 290
                       C 180 295, 115 275, 105 230
                       C 95 180, 135 125, 185 118
                       C 195 115, 202 115, 210 115 Z"
                    stroke={i % 2 === 0 ? "url(#mobiusNeonGrad2)" : "url(#mobiusNeonGrad1)"}
                    strokeWidth={strokeW * 0.85}
                    strokeLinecap="round"
                    fill="none"
                    opacity={opacity * 0.88}
                  />
                </g>
              );
            })}

            {/* Specular Front Sheen */}
            <path
              d="M 170 52 C 220 50, 300 90, 340 140"
              stroke="url(#mobiusShineRef)"
              strokeWidth="4.5"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            <path
              d="M 75 230 C 65 170, 105 95, 160 62"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              opacity="0.6"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
