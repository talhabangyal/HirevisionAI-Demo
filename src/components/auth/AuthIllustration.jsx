'use client';

export default function AuthIllustration({ className = '' }) {
  return (
    <div className={`relative w-full flex items-end justify-end pointer-events-none select-none ${className}`}>
      <svg
        viewBox="0 0 600 400"
        className="w-full max-w-[520px] h-auto overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Radiating perspective dashed network rays matching reference */}
        <g stroke="#0F172A" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.85">
          <line x1="420" y1="210" x2="620" y2="140" />
          <line x1="420" y1="210" x2="640" y2="200" />
          <line x1="420" y1="210" x2="630" y2="280" />
          <line x1="420" y1="210" x2="560" y2="340" />
          
          <line x1="280" y1="260" x2="160" y2="320" />
          <line x1="280" y1="280" x2="170" y2="360" />
          <line x1="290" y1="300" x2="190" y2="390" />
        </g>

        {/* Minimalist modern building / house architectural line-art */}
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="#FFFFFF">
          
          {/* Main House Base / Facade */}
          <rect x="290" y="220" width="160" height="150" fill="#FFFFFF" />

          {/* Pitched Roof (Double-line matching reference) */}
          <path d="M 240 220 L 370 120 L 500 220" />
          <path d="M 260 215 L 370 130 L 480 215" strokeWidth="2" />
          
          {/* Upper Gable Triangle Accent */}
          <path d="M 370 135 L 370 170" strokeWidth="2" />
          
          {/* Left Window (4-pane grid) */}
          <rect x="315" y="240" width="45" height="55" fill="#FFFFFF" />
          <line x1="337.5" y1="240" x2="337.5" y2="295" strokeWidth="2" />
          <line x1="315" y1="267.5" x2="360" y2="267.5" strokeWidth="2" />

          {/* Right Window (4-pane grid) */}
          <rect x="380" y="240" width="45" height="55" fill="#FFFFFF" />
          <line x1="402.5" y1="240" x2="402.5" y2="295" strokeWidth="2" />
          <line x1="380" y1="267.5" x2="425" y2="267.5" strokeWidth="2" />

          {/* Right Extension / Side Wing with Vertical Slats */}
          <path d="M 450 250 L 520 250 L 520 370 L 450 370" />
          <line x1="465" y1="250" x2="465" y2="370" strokeWidth="2" />
          <line x1="480" y1="250" x2="480" y2="370" strokeWidth="2" />
          <line x1="495" y1="250" x2="495" y2="370" strokeWidth="2" />
          <line x1="510" y1="250" x2="510" y2="370" strokeWidth="2" />

          {/* Lower Doorway / Entrance */}
          <rect x="350" y="315" width="40" height="55" fill="#FFFFFF" />
          <circle cx="383" cy="345" r="2.5" fill="#0F172A" />
        </g>

        {/* Fluffy Line-art Clouds / Shrubs around Base */}
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="#FFFFFF">
          {/* Left Bush / Cloud */}
          <path d="M 230 370 
                   C 230 350, 250 340, 265 345 
                   C 275 330, 300 330, 310 350 
                   C 320 355, 325 365, 320 370 Z" />

          {/* Right Bush / Cloud */}
          <path d="M 480 370 
                   C 480 345, 500 335, 515 345 
                   C 525 330, 550 335, 560 350 
                   C 575 350, 585 360, 580 370 Z" />
        </g>
      </svg>
    </div>
  );
}
