// Helper to generate reviewer / employee ID:
// format: emp-(first+last initial + 0-9 digit)-(6 alphanumeric chars)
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
