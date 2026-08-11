import type {
  Candidate,
  DemandForm,
  RankedCandidate,
  ScoreBreakdown,
  AvailabilityLabel,
} from '../types';
import { MOCK_CANDIDATES } from '../data/mockCandidates';

// Weights stored as config — a one-line change with a test, not a code hunt.
export const SCORING_WEIGHTS = { skill: 0.5, avail: 0.3, role: 0.2 } as const;

// ---------------------------------------------------------------------------
// Pure sub-score functions (individually unit-testable per Rule 7)
// ---------------------------------------------------------------------------

export const calculateSkillScore = (
  requiredSkills: string[],
  candidateSkills: Candidate['skills'],
): number => {
  if (requiredSkills.length === 0) return 0;
  const scores = requiredSkills.map((reqSkill) => {
    const found = candidateSkills.find(
      (s) => s.skill.toLowerCase() === reqSkill.toLowerCase(),
    );
    if (!found) return 0;
    if (found.proficiencyLevel >= 4) return 100;
    const partialMap: Record<number, number> = { 1: 20, 2: 50, 3: 75 };
    return partialMap[found.proficiencyLevel] ?? 0;
  });
  return scores.reduce((a, b) => a + b, 0) / scores.length;
};

export const calculateAvailabilityScore = (allocationPercentage: number): number => {
  if (allocationPercentage === 0) return 100;
  if (allocationPercentage <= 50) return 70;
  return 20;
};

export const calculateRoleScore = (
  candidateRole: string,
  requiredRole: string,
): number => {
  if (!requiredRole) return 50;
  return candidateRole === requiredRole ? 100 : 50;
};

export const calculateTotalScore = (
  sSkill: number,
  sAvail: number,
  sRole: number,
): number =>
  Math.round(
    SCORING_WEIGHTS.skill * sSkill +
    SCORING_WEIGHTS.avail * sAvail +
    SCORING_WEIGHTS.role * sRole,
  );

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const resolveAvailabilityLabel = (
  allocationPct: number,
  availDate: string,
): AvailabilityLabel => {
  if (allocationPct === 0) return 'Available Now';
  const diffDays = Math.ceil(
    (new Date(availDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays <= 7) return 'Next Mon';
  if (diffDays <= 14) return '2 Week Notice';
  return 'Limited';
};

const buildReason = (
  breakdown: ScoreBreakdown,
  requiredRole: string,
  primaryRole: string,
): string => {
  const parts: string[] = [];

  if (breakdown.sSkill >= 90) parts.push('strong skill alignment');
  else if (breakdown.sSkill >= 60) parts.push('partial skill alignment');
  else parts.push('limited skill alignment');

  if (breakdown.sAvail === 100) parts.push('high availability');
  else if (breakdown.sAvail === 70) parts.push('moderate availability');
  else parts.push('constrained availability');

  parts.push(primaryRole === requiredRole ? 'exact role match' : 'adjacent role');

  const [first, ...rest] = parts;
  return `${first.charAt(0).toUpperCase()}${first.slice(1)}, ${rest.join(', ')}.`;
};

// ---------------------------------------------------------------------------
// Main ranking function
// ---------------------------------------------------------------------------

export const scoreAndRank = (demand: DemandForm): RankedCandidate[] => {
  const results: RankedCandidate[] = MOCK_CANDIDATES.map((candidate) => {
    const sSkill = calculateSkillScore(demand.requiredSkills, candidate.skills);
    const sAvail = calculateAvailabilityScore(candidate.currentAllocationPercentage);
    const sRole = calculateRoleScore(candidate.primaryRole, demand.requiredRole as string);
    const sTotal = calculateTotalScore(sSkill, sAvail, sRole);

    const breakdown: ScoreBreakdown = {
      sSkill: Math.round(sSkill),
      sAvail: Math.round(sAvail),
      sRole: Math.round(sRole),
      sTotal,
    };

    const skillsMatched = demand.requiredSkills.filter((reqSkill) =>
      candidate.skills.some(
        (s) => s.skill.toLowerCase() === reqSkill.toLowerCase() && s.proficiencyLevel >= 1,
      ),
    );
    const skillsMissing = demand.requiredSkills.filter(
      (reqSkill) =>
        !candidate.skills.some((s) => s.skill.toLowerCase() === reqSkill.toLowerCase()),
    );

    return {
      candidate,
      breakdown,
      availabilityLabel: resolveAvailabilityLabel(
        candidate.currentAllocationPercentage,
        candidate.availabilityDate,
      ),
      reason: buildReason(breakdown, demand.requiredRole as string, candidate.primaryRole),
      skillsMatched,
      skillsMissing,
    };
  });

  // Sort: highest sTotal first; tie-break by earliest availabilityDate, then id (audit-reproducible)
  return results.sort((a, b) => {
    if (b.breakdown.sTotal !== a.breakdown.sTotal) return b.breakdown.sTotal - a.breakdown.sTotal;
    const dateA = new Date(a.candidate.availabilityDate).getTime();
    const dateB = new Date(b.candidate.availabilityDate).getTime();
    if (dateA !== dateB) return dateA - dateB;
    return a.candidate.id.localeCompare(b.candidate.id);
  });
};
