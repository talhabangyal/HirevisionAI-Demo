// Helper to generate interview ID:
// Format: int-(post initial + 0-9 digit)-(6 alphanumeric chars)
// Example: int-ai3-9v2k8p
export function generateInterviewId(position = '') {
  const pInitial = (position && position.trim()[0]) ? position.trim()[0].toLowerCase() : 'i';
  const digit = Math.floor(Math.random() * 10);
  const middle = `${pInitial}t${digit}`;

  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `int-${middle}-${randomPart}`;
}

export function formatInterviewDateTime(date = new Date()) {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }) + ' • ' + d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const INTERVIEW_POSITIONS = [
  'AI Developer',
  'ML Engineer',
  'HR',
  'Full Stack Developer',
  'Data Scientist',
];

export const INTERVIEW_COMPLEXITIES = [
  {
    level: 'Easy',
    description: 'Foundational concept review, conversational introduction & preliminary sanity check',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    level: 'Medium',
    description: 'Intermediate problem-solving, architectural scenarios & hands-on application',
    badgeColor: 'bg-blue-50 text-[#1646E5] border-blue-200',
  },
  {
    level: 'Complex / Difficult',
    description: 'Deep distributed systems design, live code synthesis, edge-case probing & stress testing',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
  },
];

export const INTERVIEW_DURATIONS = [5, 10, 20, 30];

export const HIREVISION_PRODUCTS = [
  {
    id: 'H-VOICE',
    name: 'H-VOICE',
    label: 'Autonomous Voice & Speech Screening',
    description: 'Multilingual conversational voice screening across 40+ native languages & dialects.',
    icon: 'solar:soundwave-bold',
    color: 'text-[#1646E5]',
  },
  {
    id: 'H-SCREEN',
    name: 'H-SCREEN',
    label: 'Deep AI Resume & Competency Mapping',
    description: 'Semantic resume intelligence and blind qualification rank analysis.',
    icon: 'solar:document-bold',
    color: 'text-emerald-600',
  },
  {
    id: 'H-SHIELD',
    name: 'H-SHIELD',
    label: 'Real-Time Anti-Cheat & Eye Gaze Proctoring',
    description: 'Multimodal focus radar, secondary device reflection & background whisper detection.',
    icon: 'solar:shield-check-bold',
    color: 'text-[#FF5412]',
  },
  {
    id: 'H-ROUTE',
    name: 'H-ROUTE',
    label: 'Calibrated Scoring & ATS Orchestration',
    description: 'Automated rubric grading, scorecard PDF generation, and bi-directional ATS sync.',
    icon: 'solar:routing-2-bold',
    color: 'text-purple-600',
  },
];

// Initial realistic interviews covering Running, Pending, and Completed
export const INITIAL_INTERVIEWS = [
  {
    id: 'int-mt4-9k2x5r',
    name: 'Distributed Neural Optimization & CUDA Screening',
    position: 'ML Engineer',
    complexity: 'Complex / Difficult',
    date: 'Today, Nov 30, 2026',
    time: '01:00 PM',
    duration: 20,
    status: 'running', // 'running' | 'pending' | 'completed'
    liveElapsed: '14:22 / 20 min',
    candidate: {
      id: 'cdt-dm4-5r7k9a',
      firstName: 'David',
      lastName: 'Mitchell',
      email: 'david.mitchell@innovate.dev',
      position: 'ML Engineer',
      profileImage: '/candidate-profile/avatar-2.svg',
    },
    products: ['H-VOICE', 'H-SCREEN', 'H-SHIELD', 'H-ROUTE'],
    autoDisableAfterTest: true,
    proctoringSummary: 'Webcam Active • Gaze Centered • 0 Violations',
    createdAt: 'Nov 30, 2026 • 12:45 PM',
  },
  {
    id: 'int-at8-3v7m1p',
    name: 'Autonomous AI Agent Architecture Screening',
    position: 'AI Developer',
    complexity: 'Medium',
    date: 'Today, Nov 30, 2026',
    time: '01:15 PM',
    duration: 10,
    status: 'running',
    liveElapsed: '06:45 / 10 min',
    candidate: {
      id: 'cdt-ak3-9p2m6v',
      firstName: 'Alex',
      lastName: 'Kumar',
      email: 'alex.kumar@cloudscale.net',
      position: 'AI Developer',
      profileImage: '/candidate-profile/avatar-1.svg',
    },
    products: ['H-VOICE', 'H-SHIELD'],
    autoDisableAfterTest: false,
    proctoringSummary: '1 Peripheral Glance Flagged (4s at 04:12)',
    createdAt: 'Nov 30, 2026 • 01:05 PM',
  },
  {
    id: 'int-ht2-6q8y4b',
    name: 'Global People Operations & Behavioral Assessment',
    position: 'HR',
    complexity: 'Easy',
    date: 'Dec 1, 2026',
    time: '11:00 AM',
    duration: 20,
    status: 'pending',
    liveElapsed: null,
    candidate: {
      id: 'cdt-er9-2w4y8n',
      firstName: 'Elena',
      lastName: 'Rostova',
      email: 'elena.rostova@globaltalent.com',
      position: 'HR',
      profileImage: '/candidate-profile/default.svg',
    },
    products: ['H-VOICE', 'H-ROUTE'],
    autoDisableAfterTest: true,
    proctoringSummary: 'Scheduled • Invitation Dispatched',
    createdAt: 'Nov 29, 2026 • 03:20 PM',
  },
  {
    id: 'int-at5-1t4w8k',
    name: 'Senior Next.js & Turbopack Core Systems Round',
    position: 'AI Developer',
    complexity: 'Complex / Difficult',
    date: 'Dec 2, 2026',
    time: '03:30 PM',
    duration: 30,
    status: 'pending',
    liveElapsed: null,
    candidate: {
      id: 'cdt-sj7-8m3x4q',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      email: 'sarah.jenkins@techcorp.io',
      position: 'AI Developer',
      profileImage: '/candidate-profile/avatar-1.svg',
    },
    products: ['H-VOICE', 'H-SCREEN', 'H-SHIELD', 'H-ROUTE'],
    autoDisableAfterTest: true,
    proctoringSummary: 'Scheduled • Pre-test Camera Calibration Sent',
    createdAt: 'Nov 29, 2026 • 04:15 PM',
  },
  {
    id: 'int-mt1-7b9r2m',
    name: 'Edge AI Deployment & Model Quantization Test',
    position: 'ML Engineer',
    complexity: 'Medium',
    date: 'Nov 28, 2026',
    time: '02:00 PM',
    duration: 20,
    status: 'completed',
    liveElapsed: null,
    candidate: {
      id: 'cdt-tw8-3b8c5z',
      firstName: 'Thomas',
      lastName: 'Wright',
      email: 'thomas.wright@legacy.org',
      position: 'ML Engineer',
      profileImage: '/candidate-profile/default.svg',
    },
    products: ['H-VOICE', 'H-SHIELD', 'H-ROUTE'],
    autoDisableAfterTest: true,
    score: 94,
    integrityTrustScore: '99.4%',
    proctoringSummary: 'Clean Verification • Certified by Alexander Wright',
    createdAt: 'Nov 28, 2026 • 01:30 PM',
  },
  {
    id: 'int-at7-4m8v3z',
    name: 'Deep Learning Inference Optimization Round',
    position: 'AI Developer',
    complexity: 'Complex / Difficult',
    date: 'Nov 27, 2026',
    time: '10:30 AM',
    duration: 30,
    status: 'completed',
    liveElapsed: null,
    candidate: {
      id: 'cdt-sj7-8m3x4q',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      email: 'sarah.jenkins@techcorp.io',
      position: 'AI Developer',
      profileImage: '/candidate-profile/avatar-1.svg',
    },
    products: ['H-VOICE', 'H-SCREEN', 'H-SHIELD', 'H-ROUTE'],
    autoDisableAfterTest: false,
    score: 91,
    integrityTrustScore: '98.8%',
    proctoringSummary: 'Clean Verification • Greenhouse Synced',
    createdAt: 'Nov 27, 2026 • 09:45 AM',
  },
];

// LocalStorage helpers for Interviews
export function getStoredInterviews() {
  if (typeof window === 'undefined') return INITIAL_INTERVIEWS;
  try {
    const raw = localStorage.getItem('hv_interviews');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // fallback
  }
  return INITIAL_INTERVIEWS;
}

export function saveStoredInterviews(interviews) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('hv_interviews', JSON.stringify(interviews));
    window.dispatchEvent(new CustomEvent('hv_interviews_updated', { detail: { interviews } }));
  } catch (e) {
    // fallback
  }
}
