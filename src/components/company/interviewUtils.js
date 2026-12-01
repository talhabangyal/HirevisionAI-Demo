// Helper to generate interview ID:
// format: int-(post initial + t + 0-9 digit)-(6 alphanumeric chars)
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
  return (
    d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) +
    ' • ' +
    d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  );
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
    description: 'Foundational concept review, conversational introduction & preliminary check',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    level: 'Medium',
    description: 'Intermediate problem-solving, architectural scenarios & hands-on application',
    badgeColor: 'bg-blue-50 text-[#1646E5] border-blue-200',
  },
  {
    level: 'Complex / Difficult',
    description: 'Deep distributed systems design, live synthesis, edge-case probing & stress testing',
    badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
  },
];

export const INTERVIEW_DURATIONS = [5, 10, 20, 30];

export const HIREVISION_PRODUCTS = [
  {
    id: 'H-VOICE',
    name: 'H-VOICE',
    label: 'Autonomous Voice & Speech Screening',
    description: 'Multilingual conversational voice & video screening across 40+ languages.',
    icon: 'solar:soundwave-bold',
    color: 'text-[#1646E5]',
  },
  {
    id: 'H-SCREEN',
    name: 'H-SCREEN',
    label: 'Deep AI Resume & Written Assessment',
    description: 'Semantic skill mapping and locked written evaluation (copy/paste disabled).',
    icon: 'solar:document-bold',
    color: 'text-emerald-600',
  },
  {
    id: 'H-SHIELD',
    name: 'H-SHIELD',
    label: 'Real-Time Anti-Cheat & Motion Proctoring',
    description: 'Fullscreen lock, webcam motion detection, identity card & 360° room verification.',
    icon: 'solar:shield-check-bold',
    color: 'text-[#FF5412]',
  },
  {
    id: 'H-ROUTE',
    name: 'H-ROUTE',
    label: 'Calibrated Scoring & ATS Orchestration',
    description: 'Automated rubric grading, scorecard generation, and bi-directional ATS sync.',
    icon: 'solar:routing-2-bold',
    color: 'text-purple-600',
  },
];
