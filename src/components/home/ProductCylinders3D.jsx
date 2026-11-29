'use client';

export default function ProductCylinders3D() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden opacity-95">
      <div className="relative w-full max-w-5xl h-[560px] flex items-center justify-center">
        
        {/* Warm Ambient Glow */}
        <div className="absolute w-[600px] h-[380px] bg-gradient-to-r from-red-500/20 via-orange-500/25 to-purple-600/20 rounded-full blur-3xl transform rotate-6" />

        {/* 3D Fluted Cylinder Sculpture */}
        <svg
          viewBox="0 0 920 540"
          className="w-full h-full object-contain"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="colGradScarlet" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#991B1B" />
              <stop offset="35%" stopColor="#DC2626" />
              <stop offset="65%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>

            <linearGradient id="colGradFlame" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C2410C" />
              <stop offset="35%" stopColor="#EA580C" />
              <stop offset="65%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#9A3412" />
            </linearGradient>

            <linearGradient id="colGradMagenta" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9D174D" />
              <stop offset="35%" stopColor="#DB2777" />
              <stop offset="65%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#831843" />
            </linearGradient>

            <linearGradient id="colGradViolet" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#581C87" />
              <stop offset="35%" stopColor="#7E22CE" />
              <stop offset="65%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#3B0764" />
            </linearGradient>

            <linearGradient id="baseCylinderBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="30%" stopColor="#EA580C" />
              <stop offset="60%" stopColor="#DB2777" />
              <stop offset="100%" stopColor="#7E22CE" />
            </linearGradient>

            <filter id="cylShadow" x="-10%" y="-10%" width="130%" height="130%">
              <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#450A0A" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* S-curved fluted column array */}
          <g filter="url(#cylShadow)" transform="translate(60, 40)">
            {/* Deep Underlayer */}
            <path
              d="M 60 320 C 200 370, 350 360, 500 270 C 620 190, 740 210, 820 260"
              stroke="url(#baseCylinderBack)"
              strokeWidth="140"
              strokeLinecap="round"
              opacity="0.8"
            />

            {/* Dense 3D cylindrical vertical ribs */}
            {Array.from({ length: 36 }).map((_, idx) => {
              const x = 50 + idx * 22;
              const progress = idx / 36;
              const curveY = 270 + Math.sin(progress * Math.PI * 1.4) * 60;
              const height = 240 + Math.cos(progress * Math.PI) * 50;

              let grad = "url(#colGradScarlet)";
              if (idx > 9 && idx <= 18) grad = "url(#colGradFlame)";
              else if (idx > 18 && idx <= 27) grad = "url(#colGradMagenta)";
              else if (idx > 27) grad = "url(#colGradViolet)";

              return (
                <g key={idx}>
                  {/* Flute Pillar */}
                  <rect
                    x={x}
                    y={curveY - height / 2}
                    width="16"
                    height={height}
                    rx="8"
                    fill={grad}
                    opacity="0.95"
                  />
                  {/* Specular cap highlight */}
                  <ellipse
                    cx={x + 8}
                    cy={curveY - height / 2 + 7}
                    rx="7"
                    ry="3.5"
                    fill="#FFFFFF"
                    opacity="0.65"
                  />
                  {/* Specular vertical streak */}
                  <line
                    x1={x + 10}
                    y1={curveY - height / 2 + 12}
                    x2={x + 10}
                    y2={curveY + height / 2 - 12}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                    opacity="0.4"
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
