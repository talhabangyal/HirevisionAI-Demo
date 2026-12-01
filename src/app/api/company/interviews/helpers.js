export const PRODUCT_MAP_TO_ENUM = {
  'H-VOICE': 'H_VOICE',
  'H-SCREEN': 'H_SCREEN',
  'H-SHIELD': 'H_SHIELD',
  'H-ROUTE': 'H_ROUTE',
  H_VOICE: 'H_VOICE',
  H_SCREEN: 'H_SCREEN',
  H_SHIELD: 'H_SHIELD',
  H_ROUTE: 'H_ROUTE',
};

export const ENUM_TO_PRODUCT_LABEL = {
  H_VOICE: 'H-VOICE',
  H_SCREEN: 'H-SCREEN',
  H_SHIELD: 'H-SHIELD',
  H_ROUTE: 'H-ROUTE',
};

export const COMPLEXITY_TO_ENUM = {
  Easy: 'EASY',
  Medium: 'MEDIUM',
  'Complex / Difficult': 'COMPLEX',
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  COMPLEX: 'COMPLEX',
};

export const ENUM_TO_COMPLEXITY = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  COMPLEX: 'Complex / Difficult',
};

export function resolveInterviewMode(enumProducts, explicitMode) {
  if (explicitMode) return explicitMode;
  const hasVoiceOrShield = enumProducts.includes('H_VOICE') || enumProducts.includes('H_SHIELD');
  const hasScreenOnly = enumProducts.includes('H_SCREEN') && !enumProducts.includes('H_VOICE');
  if (hasVoiceOrShield && enumProducts.includes('H_SCREEN')) return 'HYBRID';
  if (hasScreenOnly) return 'WRITTEN';
  return 'VIDEO_AUDIO';
}

export function formatInterviewRecord(rec) {
  return {
    id: rec.id,
    interviewCode: rec.interviewCode,
    accessToken: rec.accessToken,
    name: rec.name,
    position: rec.position,
    complexity: ENUM_TO_COMPLEXITY[rec.complexity] || 'Medium',
    date: rec.scheduledDate,
    time: rec.scheduledTime,
    duration: rec.durationMinutes,
    status: rec.status.toLowerCase(),
    mode: rec.mode,
    products: (rec.products || []).map((p) => ENUM_TO_PRODUCT_LABEL[p] || p),
    autoDisableAfterTest: rec.autoDisableAfterTest,
    requireDesktopApp: rec.requireDesktopApp,
    desktopAppVerified: rec.desktopAppVerified,
    score: rec.score,
    integrityTrustScore: rec.integrityTrustScore ? `${rec.integrityTrustScore.toFixed(1)}%` : null,
    terminationReason: rec.terminationReason,
    proctoringSummary: rec.proctoringSummary || 'Scheduled • Awaiting Candidate',
    startedAt: rec.startedAt ? rec.startedAt.toISOString() : null,
    endedAt: rec.endedAt ? rec.endedAt.toISOString() : null,
    createdAt: rec.createdAt.toISOString(),
    flagsCount: rec._count?.flags ?? (rec.flags ? rec.flags.length : 0),
    candidate: rec.candidate
      ? {
          id: rec.candidate.id,
          candidateCode: rec.candidate.candidateCode,
          firstName: rec.candidate.user.firstName,
          lastName: rec.candidate.user.lastName,
          email: rec.candidate.user.email,
          position: rec.candidate.position,
          profileImage: rec.candidate.user.avatarUrl || '/candidate-profile/default.svg',
        }
      : null,
  };
}
