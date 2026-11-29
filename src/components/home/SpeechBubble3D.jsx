'use client';

export default function SpeechBubble3D({ className = '' }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Floor Shadow */}
      <div 
        className="absolute -bottom-10 w-72 sm:w-96 h-12 bg-slate-400/25 rounded-[100%] blur-2xl transform scale-y-50"
        aria-hidden="true"
      />

      {/* 3D Ribbed Isometric Speech Bubble */}
      <div className="relative animate-float-gentle animate-ribbon-shine">
        <svg
          viewBox="0 0 540 500"
          className="w-[340px] sm:w-[440px] lg:w-[490px] h-auto overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Vivid metallic cyan to electric blue to royal purple gradients */}
            <linearGradient id="neonRibbonGrad1" x1="0%" y1="0%" x2="100%" y2="90%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="25%" stopColor="#2563EB" />
              <stop offset="60%" stopColor="#7C3AED" />
              <stop offset="85%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>

            <linearGradient id="neonRibbonGrad2" x1="10%" y1="0%" x2="90%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="30%" stopColor="#1D4ED8" />
              <stop offset="65%" stopColor="#6D28D9" />
              <stop offset="90%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>

            <linearGradient id="neonRibbonDark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="40%" stopColor="#1E3A8A" />
              <stop offset="80%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#3B0764" />
            </linearGradient>

            <linearGradient id="specularGlow" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="40%" stopColor="#E0F2FE" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#C084FC" stopOpacity="0" />
            </linearGradient>

            <filter id="ribbonShadowRef" x="-15%" y="-15%" width="135%" height="135%">
              <feDropShadow dx="10" dy="20" stdDeviation="16" floodColor="#1E1B4B" floodOpacity="0.28" />
            </filter>
          </defs>

          {/* Isometric Perspective Speech Box with Parallel Corrugated Ribs */}
          <g filter="url(#ribbonShadowRef)" transform="translate(15, 15)">
            {/* 16 densely packed extruded ribbed strands */}
            {Array.from({ length: 16 }).map((_, i) => {
              const offsetX = i * 4.6;
              const offsetY = -i * 3.8;
              const opacity = 0.82 + (i / 16) * 0.18;
              const strokeWidth = 5.8;

              return (
                <g key={i} transform={`translate(${offsetX}, ${offsetY})`}>
                  {/* Outer rounded squarish speech bubble loop with folded tail */}
                  <path
                    d="M 150 90 
                       L 380 90
                       C 425 90, 455 120, 455 165
                       L 455 305
                       C 455 350, 425 380, 380 380
                       L 270 380
                       L 220 440
                       L 215 380
                       L 150 380
                       C 105 380, 75 350, 75 305
                       L 75 165
                       C 75 120, 105 90, 150 90 Z"
                    stroke={i % 2 === 0 ? "url(#neonRibbonGrad1)" : "url(#neonRibbonGrad2)"}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    opacity={opacity}
                  />

                  {/* Inner parallel loop cut-out */}
                  <path
                    d="M 185 145 
                       L 345 145
                       C 375 145, 395 165, 395 195
                       L 395 275
                       C 395 305, 375 325, 345 325
                       L 185 325
                       C 155 325, 135 305, 135 275
                       L 135 195
                       C 135 165, 155 145, 185 145 Z"
                    stroke={i % 2 === 0 ? "url(#neonRibbonGrad2)" : "url(#neonRibbonDark)"}
                    strokeWidth={strokeWidth * 0.85}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                    opacity={opacity * 0.88}
                  />
                </g>
              );
            })}

            {/* Specular Front Light Sheen */}
            <path
              d="M 160 80 L 390 80 C 430 80, 460 110, 460 150"
              stroke="url(#specularGlow)"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity="0.85"
            />
            <path
              d="M 190 135 L 350 135"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
              opacity="0.65"
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
