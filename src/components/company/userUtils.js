// Helper to generate employee / reviewer ID:
// Format: emp-(first+last initial + 0-9 digit)-(6 alphanumeric chars)
// Example: emp-sj7-8m3x4q
export function generateEmployeeId(firstName = '', lastName = '') {
  const fInitial = (firstName && firstName.trim()[0]) ? firstName.trim()[0].toLowerCase() : 'e';
  const lInitial = (lastName && lastName.trim()[0]) ? lastName.trim()[0].toLowerCase() : 'm';
  const digit = Math.floor(Math.random() * 10);
  const middle = `${fInitial}${lInitial}${digit}`;

  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `emp-${middle}-${randomPart}`;
}

export function formatDateTime(date = new Date()) {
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

// Initial 14 Company Employees (Matching the 14 Talent Team Admin Seats currently subscribed)
export const INITIAL_EMPLOYEES = [
  {
    id: 'emp-sj1-9k2f4x',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'sarah.jenkins@hirevision.ai',
    phone: '+1 (415) 890-4421',
    role: 'Lead AI Ethics & Proctoring Reviewer',
    department: 'Compliance & Integrity',
    flagsAssisted: 42,
    verifiedInterviews: 184,
    profileImage: '/company-profile/company-avatar-1.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 10, 2026 • 09:00 AM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-dm2-4w7q8p',
    firstName: 'David',
    lastName: 'Mitchell',
    email: 'david.mitchell@hirevision.ai',
    phone: '+1 (415) 340-9988',
    role: 'Machine Learning Technical Evaluator',
    department: 'Engineering & AI',
    flagsAssisted: 31,
    verifiedInterviews: 142,
    profileImage: '/company-profile/company-avatar-2.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 11, 2026 • 10:15 AM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-er3-6v9b2m',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@hirevision.ai',
    phone: '+44 20 7946 0912',
    role: 'Senior Talent Partner & Scorecard Certifier',
    department: 'Technical Talent Acquisition',
    flagsAssisted: 19,
    verifiedInterviews: 98,
    profileImage: '/company-profile/default.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 12, 2026 • 11:30 AM',
    canResolveFlags: false,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-ak4-3t8y5n',
    firstName: 'Alex',
    lastName: 'Kumar',
    email: 'alex.kumar@hirevision.ai',
    phone: '+1 (510) 670-2210',
    role: 'Proctoring Telemetry Specialist',
    department: 'Compliance & Integrity',
    flagsAssisted: 68,
    verifiedInterviews: 215,
    profileImage: '/company-profile/company-avatar-1.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 13, 2026 • 01:20 PM',
    canResolveFlags: true,
    canCertifyScorecards: false,
  },
  {
    id: 'emp-mc5-8r2x7k',
    firstName: 'Maya',
    lastName: 'Chen',
    email: 'maya.chen@hirevision.ai',
    phone: '+1 (408) 555-0199',
    role: 'Engineering Hiring Manager',
    department: 'Engineering & AI',
    flagsAssisted: 14,
    verifiedInterviews: 86,
    profileImage: '/company-profile/company-avatar-2.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 14, 2026 • 02:45 PM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-ja6-1q5m9z',
    firstName: 'James',
    lastName: 'Anderson',
    email: 'james.anderson@hirevision.ai',
    phone: '+1 (206) 555-8932',
    role: 'Lead Technical Interviewer',
    department: 'Technical Talent Acquisition',
    flagsAssisted: 27,
    verifiedInterviews: 129,
    profileImage: '/company-profile/default.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 15, 2026 • 09:10 AM',
    canResolveFlags: false,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-sp7-7k3v2l',
    firstName: 'Sofia',
    lastName: 'Patel',
    email: 'sofia.patel@hirevision.ai',
    phone: '+1 (312) 555-6671',
    role: 'AI Model Discrepancy Auditor',
    department: 'Compliance & Integrity',
    flagsAssisted: 53,
    verifiedInterviews: 177,
    profileImage: '/company-profile/company-avatar-1.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 16, 2026 • 11:00 AM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-lm8-9p4w1s',
    firstName: 'Lucas',
    lastName: 'Moreau',
    email: 'lucas.moreau@hirevision.ai',
    phone: '+33 1 42 68 55 00',
    role: 'Multilingual Voice Assessor',
    department: 'People Operations',
    flagsAssisted: 22,
    verifiedInterviews: 114,
    profileImage: '/company-profile/company-avatar-2.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 17, 2026 • 03:30 PM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-og9-5r8m4c',
    firstName: 'Olivia',
    lastName: 'Garcia',
    email: 'olivia.garcia@hirevision.ai',
    phone: '+1 (786) 555-4321',
    role: 'HR Verification Partner',
    department: 'People Operations',
    flagsAssisted: 16,
    verifiedInterviews: 79,
    profileImage: '/company-profile/default.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 18, 2026 • 08:45 AM',
    canResolveFlags: false,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-kw0-2t7q6j',
    firstName: 'Kevin',
    lastName: 'Wong',
    email: 'kevin.wong@hirevision.ai',
    phone: '+1 (650) 555-9012',
    role: 'Senior AI Platform Assessor',
    department: 'Engineering & AI',
    flagsAssisted: 38,
    verifiedInterviews: 163,
    profileImage: '/company-profile/company-avatar-1.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 19, 2026 • 10:20 AM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-rt1-8k5v3h',
    firstName: 'Rachel',
    lastName: 'Taylor',
    email: 'rachel.taylor@hirevision.ai',
    phone: '+1 (617) 555-3478',
    role: 'Talent Acquisition Assessor',
    department: 'Technical Talent Acquisition',
    flagsAssisted: 12,
    verifiedInterviews: 64,
    profileImage: '/company-profile/company-avatar-2.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 20, 2026 • 01:15 PM',
    canResolveFlags: false,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-bd2-4p9m8w',
    firstName: 'Brian',
    lastName: 'Dubois',
    email: 'brian.dubois@hirevision.ai',
    phone: '+1 (303) 555-7821',
    role: 'Proctoring Anomaly Resolver',
    department: 'Compliance & Integrity',
    flagsAssisted: 47,
    verifiedInterviews: 152,
    profileImage: '/company-profile/default.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 21, 2026 • 04:00 PM',
    canResolveFlags: true,
    canCertifyScorecards: false,
  },
  {
    id: 'emp-nk3-1v6q7y',
    firstName: 'Nina',
    lastName: 'Kowalski',
    email: 'nina.kowalski@hirevision.ai',
    phone: '+49 30 555 8921',
    role: 'Executive Interview Certifier',
    department: 'People Operations',
    flagsAssisted: 8,
    verifiedInterviews: 45,
    profileImage: '/company-profile/company-avatar-1.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 22, 2026 • 11:40 AM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
  {
    id: 'emp-tb4-7m2r5k',
    firstName: 'Tariq',
    lastName: 'Bakir',
    email: 'tariq.bakir@hirevision.ai',
    phone: '+971 4 555 6789',
    role: 'Senior Technical Evaluator',
    department: 'Engineering & AI',
    flagsAssisted: 29,
    verifiedInterviews: 108,
    profileImage: '/company-profile/company-avatar-2.svg',
    status: 'active',
    autoDisablePeriod: 'Never',
    createdAt: 'Nov 23, 2026 • 02:30 PM',
    canResolveFlags: true,
    canCertifyScorecards: true,
  },
];

export const TOTAL_SUBSCRIPTION_SEATS = 25;

export const EMPLOYEE_ROLES = [
  'Lead Technical Interviewer',
  'Lead AI Ethics & Proctoring Reviewer',
  'Machine Learning Technical Evaluator',
  'Senior Talent Partner & Scorecard Certifier',
  'Proctoring Telemetry Specialist',
  'Engineering Hiring Manager',
  'AI Model Discrepancy Auditor',
  'Multilingual Voice Assessor',
  'HR Verification Partner',
  'Senior AI Platform Assessor',
  'Talent Acquisition Assessor',
  'Proctoring Anomaly Resolver',
  'Executive Interview Certifier',
];

export const EMPLOYEE_DEPARTMENTS = [
  'Engineering & AI',
  'Compliance & Integrity',
  'Technical Talent Acquisition',
  'People Operations',
  'Executive Leadership',
];

// LocalStorage helpers to keep User page and Subscription page synced
export function getStoredEmployees() {
  if (typeof window === 'undefined') return INITIAL_EMPLOYEES;
  try {
    const raw = localStorage.getItem('hv_team_users');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // fallback
  }
  return INITIAL_EMPLOYEES;
}

export function saveStoredEmployees(employees) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('hv_team_users', JSON.stringify(employees));
    const activeCount = employees.filter((e) => e.status === 'active').length;
    localStorage.setItem('hv_team_active_seats', String(activeCount));
    window.dispatchEvent(new CustomEvent('hv_team_updated', { detail: { activeCount } }));
  } catch (e) {
    // fallback
  }
}
