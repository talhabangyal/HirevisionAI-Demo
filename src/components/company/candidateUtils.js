// Helper to generate candidate ID matching specification:
// format: cdt-(first+last initial + 0-9 digit)-(6 alphanumeric chars)
export function generateCandidateId(firstName = '', lastName = '') {
  const fInitial = (firstName && firstName.trim()[0]) ? firstName.trim()[0].toLowerCase() : 'c';
  const lInitial = (lastName && lastName.trim()[0]) ? lastName.trim()[0].toLowerCase() : 'd';
  const digit = Math.floor(Math.random() * 10);
  const middle = `${fInitial}${lInitial}${digit}`;

  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `cdt-${middle}-${randomPart}`;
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
