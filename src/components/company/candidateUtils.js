// Helper to generate candidate ID matching specification:
// format: (cdt-(a to z alphabet+ 0 to 9 digit)-(6digit + char))
// Example: cdt-sj7-8m3x4q
export function generateCandidateId(firstName = '', lastName = '') {
  const fInitial = (firstName && firstName.trim()[0]) ? firstName.trim()[0].toLowerCase() : 'c';
  const lInitial = (lastName && lastName.trim()[0]) ? lastName.trim()[0].toLowerCase() : 'd';
  const digit = Math.floor(Math.random() * 10); // 0 to 9 digit
  const middle = `${fInitial}${lInitial}${digit}`; // a to z alphabet + 0 to 9 digit

  // 6 digit + char alphanumeric string
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `cdt-${middle}-${randomPart}`;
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

// Initial demo candidates matching new ID format: cdt-(a-z + 0-9)-(6digit+char)
export const INITIAL_CANDIDATES = [
  {
    id: 'cdt-sj7-8m3x4q',
    firstName: 'Sarah',
    lastName: 'Jenkins',
    email: 'sarah.jenkins@techcorp.io',
    phone: '+1 (415) 890-4421',
    position: 'AI Developer',
    profileImage: '/candidate-profile/avatar-1.svg',
    password: 'SecurePass98#',
    createdAt: 'Nov 29, 2026 • 09:30 AM',
    createdDate: new Date('2026-11-29T09:30:00'),
    autoDisablePeriod: '30 Days',
    status: 'active', // 'active' | 'archived'
  },
  {
    id: 'cdt-dm4-5r7k9a',
    firstName: 'David',
    lastName: 'Mitchell',
    email: 'david.mitchell@innovate.dev',
    phone: '+1 (415) 340-9988',
    position: 'ML Engineer',
    profileImage: '/candidate-profile/avatar-2.svg',
    password: 'MLDev2026!',
    createdAt: 'Nov 28, 2026 • 02:15 PM',
    createdDate: new Date('2026-11-28T14:15:00'),
    autoDisablePeriod: '14 Days',
    status: 'active',
  },
  {
    id: 'cdt-er9-2w4y8n',
    firstName: 'Elena',
    lastName: 'Rostova',
    email: 'elena.rostova@globaltalent.com',
    phone: '+44 20 7946 0912',
    position: 'HR',
    profileImage: '/candidate-profile/default.svg',
    password: 'HRManager*7',
    createdAt: 'Nov 27, 2026 • 11:45 AM',
    createdDate: new Date('2026-11-27T11:45:00'),
    autoDisablePeriod: 'Never',
    status: 'active',
  },
  {
    id: 'cdt-ak3-9p2m6v',
    firstName: 'Alex',
    lastName: 'Kumar',
    email: 'alex.kumar@cloudscale.net',
    phone: '+1 (510) 672-3301',
    position: 'AI Developer',
    profileImage: '/candidate-profile/avatar-1.svg',
    password: 'CloudAi2026$',
    createdAt: 'Nov 25, 2026 • 04:00 PM',
    createdDate: new Date('2026-11-25T16:00:00'),
    autoDisablePeriod: '7 Days',
    status: 'active',
  },
  {
    id: 'cdt-tw8-3b8c5z',
    firstName: 'Thomas',
    lastName: 'Wright',
    email: 'thomas.wright@legacy.org',
    phone: '+1 (212) 555-0199',
    position: 'ML Engineer',
    profileImage: '/candidate-profile/default.svg',
    password: 'OldToken#88',
    createdAt: 'Nov 20, 2026 • 10:00 AM',
    createdDate: new Date('2026-11-20T10:00:00'),
    autoDisablePeriod: '24 Hours',
    status: 'archived', // archived / disabled profile
  },
];

// LocalStorage helpers to keep Candidate and Interview pages synchronized
export function getStoredCandidates() {
  if (typeof window === 'undefined') return INITIAL_CANDIDATES;
  try {
    const raw = localStorage.getItem('hv_candidates');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    // fallback
  }
  return INITIAL_CANDIDATES;
}

export function saveStoredCandidates(candidates) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('hv_candidates', JSON.stringify(candidates));
    window.dispatchEvent(new CustomEvent('hv_candidates_updated', { detail: { candidates } }));
  } catch (e) {
    // fallback
  }
}

// Mark candidates for auto-disable after test completion
export function updateCandidatesAutoDisableAfterTest(candidateIds = []) {
  if (typeof window === 'undefined' || !candidateIds.length) return;
  try {
    const current = getStoredCandidates();
    const updated = current.map((c) => {
      if (candidateIds.includes(c.id)) {
        return {
          ...c,
          autoDisablePeriod: 'Immediately After Test',
          autoDisableAfterTest: true,
        };
      }
      return c;
    });
    saveStoredCandidates(updated);
  } catch (e) {
    // fallback
  }
}
