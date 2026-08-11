export type Role =
  | 'FRONTEND'
  | 'BACKEND'
  | 'FULLSTACK'
  | 'DESIGN'
  | 'QA'
  | 'DATA'
  | 'PLATFORM';

export type Urgency = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AvailabilityLabel =
  | 'Available Now'
  | 'Next Mon'
  | '2 Week Notice'
  | 'Limited';

export interface SkillProfile {
  skill: string;
  proficiencyLevel: number; // 1–5
}

export interface Candidate {
  id: string;
  fullName: string;
  primaryRole: Role;
  currentAllocationPercentage: number;
  availabilityDate: string; // ISO date
  geographicLocation: string;
  skills: SkillProfile[];
  avatarInitials: string;
  avatarColor: string;
}

export interface DemandForm {
  squadIntent: string;
  projectCode: string;
  businessDomain: string;
  urgency: Urgency | '';
  durationWeeks: number | '';
  requiredRole: Role | '';
  requiredSkills: string[];
}

export interface ScoreBreakdown {
  sSkill: number;   // 0–100
  sAvail: number;   // 0–100
  sRole: number;    // 0–100
  sTotal: number;   // 0–100
}

export interface RankedCandidate {
  candidate: Candidate;
  breakdown: ScoreBreakdown;
  availabilityLabel: AvailabilityLabel;
  reason: string;
  skillsMatched: string[];
  skillsMissing: string[];
}

export type SquadStatus = 'DRAFT' | 'FINALIZED' | 'ABANDONED';

export interface SquadMember {
  candidate: Candidate;
  breakdown: ScoreBreakdown;
  availabilityLabel: AvailabilityLabel;
}

export type NavItem =
  | 'demand'
  | 'queue'
  | 'teamconfig'
  | 'analytics'
  | 'support'
  | 'docs';
