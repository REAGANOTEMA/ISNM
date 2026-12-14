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
  {
    id: 6,
    code: 'BNM',
    name: 'Bachelor of Science in Nursing',
    type: 'Degree',
    durationYears: 4,
    totalFee: 3100000,
  },
];

/**
 * The live catalogue can contain historical duplicate rows. Keep the first
 * record for each programme code so the public page never shows repeats.
 */
export function dedupeProgrammes(programmes: Program[]): Program[] {
  const seen = new Set<string>();
  return programmes.filter((programme) => {
    const code = (programme.code ?? '').trim().toLowerCase();
    if (!code) return true;
    if (seen.has(code)) return false;
    seen.add(code);
    return true;
  });
}

export const PROGRAM_BLURBS: Record<string, string> = {
  CNN: 'Build the clinical foundations of professional nursing practice through rigorous theory, simulation and supervised ward experience.',
  CNM: 'Develop the skills to support mothers and newborns through pregnancy, delivery and postnatal care in partner hospitals.',
  DNM: 'An advanced nursing pathway combining advanced clinical practice, leadership and research for enrolled nurses.',
  DMM: 'An advanced midwifery pathway to strengthen practice and progress to diploma-level qualification.',
  DNE: 'Prepare to teach and mentor the next generation of nurses through a diploma in nursing education.',
  BNM: 'A four-year professional degree that deepens clinical judgement, leadership and research for a career as a registered nurse.',
};

export const PROGRAM_FEATURES: Record<string, string[]> = {
  CNN: ['Clinical practice at major hospitals', 'Skills laboratory training', 'Community health exposure'],
  CNM: ['Maternal health training', 'Delivery room practice', 'Postnatal care expertise'],
  DNM: ['Advanced nursing concepts', 'Leadership training', 'Research methodology'],
  DMM: ['Advanced midwifery skills', 'High-risk pregnancy management', 'Neonatal care specialisation'],
  DNE: ['Teaching and assessment methods', 'Curriculum development', 'Clinical mentorship'],
  BNM: ['Advanced clinical practice', 'Nursing leadership', 'Research and evidence-based care'],
};
