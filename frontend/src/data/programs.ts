import type { Program } from '@/types/content';

/**
 * Snapshot of the active programme catalogue in the website database.
 * Used as a resilience layer so the programmes page is never empty if the
 * API is momentarily unreachable. The live API remains the source of truth.
 */
export const FALLBACK_PROGRAMS: Program[] = [
  {
    id: 1,
    code: 'CNN',
    name: 'Certificate in Nursing',
    type: 'Certificate',
    durationYears: 2,
    totalFee: 1150000,
  },
  {
    id: 2,
    code: 'CNM',
    name: 'Certificate in Midwifery',
    type: 'Certificate',
    durationYears: 2,
    totalFee: 1220000,
  },
  {
    id: 3,
    code: 'DNM',
    name: 'Diploma in Nursing',
    type: 'Diploma',
    durationYears: 3,
    totalFee: 1625000,
  },
  {
    id: 4,
    code: 'DMM',
    name: 'Diploma in Midwifery',
    type: 'Diploma',
    durationYears: 3,
    totalFee: 1685000,
  },
  {
    id: 5,
    code: 'DNE',
    name: 'Diploma in Nursing Education',
    type: 'Diploma',
    durationYears: 3,
    totalFee: 1485000,
  },
];

/**
 * ISNM currently offers certificate and diploma programmes only. Any degree or
 * bachelor record that may linger in the legacy database is filtered out so the
 * public catalogue always reflects the institution's real offering.
 */
export function isDegreeProgramme(programme: Pick<Program, 'code' | 'name' | 'type'>): boolean {
  const haystack = `${programme.code ?? ''} ${programme.name ?? ''} ${programme.type ?? ''}`.toLowerCase();
  return /bachelor|degree|b\.?\s?sc|bnm/.test(haystack);
}

export function filterPublicProgrammes(programmes: Program[]): Program[] {
  return programmes.filter((programme) => !isDegreeProgramme(programme));
}

export const PROGRAM_BLURBS: Record<string, string> = {
  CNN: 'Build the clinical foundations of professional nursing practice through rigorous theory, simulation and supervised ward experience.',
  CNM: 'Develop the skills to support mothers and newborns through pregnancy, delivery and postnatal care in partner hospitals.',
  DNM: 'An advanced nursing pathway combining advanced clinical practice, leadership and research for enrolled nurses.',
  DMM: 'An advanced midwifery pathway to strengthen practice and progress to diploma-level qualification.',
  DNE: 'Prepare to teach and mentor the next generation of nurses through a diploma in nursing education.',
};

export const PROGRAM_FEATURES: Record<string, string[]> = {
  CNN: ['Clinical practice at major hospitals', 'Skills laboratory training', 'Community health exposure'],
  CNM: ['Maternal health training', 'Delivery room practice', 'Postnatal care expertise'],
  DNM: ['Advanced nursing concepts', 'Leadership training', 'Research methodology'],
  DMM: ['Advanced midwifery skills', 'High-risk pregnancy management', 'Neonatal care specialisation'],
  DNE: ['Teaching and assessment methods', 'Curriculum development', 'Clinical mentorship'],
};
