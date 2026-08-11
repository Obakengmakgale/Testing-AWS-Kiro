/**
 * Typed API client — all fetch calls to the Express backend go through here.
 * Base URL is proxied via Vite (/api → localhost:3001).
 * Auth token is the mock static token matching server/src/middleware/auth.ts.
 */

const BASE = '/api';
const TOKEN = 'squadforge-delivery-lead-token';

const headers = (): HeadersInit => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${TOKEN}`,
});

// ---------------------------------------------------------------------------
// Generic fetch wrapper — throws on non-2xx with structured error message
// ---------------------------------------------------------------------------

const request = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...headers(), ...(init.headers ?? {}) },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as Record<string, unknown>;
    const err = body['error'] as Record<string, string> | undefined;
    throw new Error(err?.['message'] ?? `Request failed: ${res.status}`);
  }

  // 204 No Content — no body to parse
  if (res.status === 204) return undefined as T;

  const json = await res.json() as { data: T };
  return json.data;
};

// ---------------------------------------------------------------------------
// API response types (mirrors server route response shapes)
// ---------------------------------------------------------------------------

export interface ApiDemand {
  id: string;
  businessDomain: string;
  projectCode: string;
  squadIntent: string;
  requiredRole: string;
  requiredSkills: string; // comma-separated from DB
  urgency: string;
  durationWeeks: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiRankedCandidate {
  candidateId: string;
  name: string;
  primaryRole: string;
  sTotal: number;
  breakdown: { sSkill: number; sAvail: number; sRole: number };
  availabilityLabel: string;
  currentAllocationPercentage: number;
  skillsMatched: string[];
  skillsMissing: string[];
  reason: string;
}

export interface ApiScoreResponse {
  demandId: string;
  capacityWarning: boolean;
  ranked: ApiRankedCandidate[];
}

export interface ApiEmployee {
  id: string;
  email: string;
  fullName: string;
  primaryRole: string;
  currentAllocationPercentage: number;
  availabilityDate: string;
  geographicLocation: string;
  avatarInitials: string;
  avatarColor: string;
  skills: { id: string; skill: string; proficiencyLevel: number }[];
}

export interface ApiSquad {
  id: string;
  demandId: string;
  squadName: string;
  status: string;
  filledSeats: number;
}

export interface ApiMemberResponse {
  squadId: string;
  employeeId: string;
  filledSeats: number;
}

// ---------------------------------------------------------------------------
// Demand endpoints
// ---------------------------------------------------------------------------

export interface CreateDemandPayload {
  businessDomain: string;
  projectCode: string;
  squadIntent: string;
  requiredRole: string;
  requiredSkills: string[];
  urgency: string;
  durationWeeks: number;
}

export const createDemand = (payload: CreateDemandPayload): Promise<ApiDemand> =>
  request<ApiDemand>('/demands', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ---------------------------------------------------------------------------
// Score endpoints
// ---------------------------------------------------------------------------

export const scoreDemand = (demandId: string): Promise<ApiScoreResponse> =>
  request<ApiScoreResponse>('/score', {
    method: 'POST',
    body: JSON.stringify({ demandId }),
  });

// ---------------------------------------------------------------------------
// Employee endpoints
// ---------------------------------------------------------------------------

export const fetchEmployees = (params?: {
  role?: string;
  skill?: string;
  availableBy?: string;
}): Promise<ApiEmployee[]> => {
  const qs = new URLSearchParams();
  if (params?.role) qs.set('role', params.role);
  if (params?.skill) qs.set('skill', params.skill);
  if (params?.availableBy) qs.set('availableBy', params.availableBy);
  const query = qs.toString();
  return request<ApiEmployee[]>(`/employees${query ? `?${query}` : ''}`);
};

// ---------------------------------------------------------------------------
// Squad endpoints
// ---------------------------------------------------------------------------

export const createSquad = (payload: {
  demandId: string;
  squadName: string;
}): Promise<ApiSquad> =>
  request<ApiSquad>('/squads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const addSquadMember = (
  squadId: string,
  employeeId: string,
): Promise<ApiMemberResponse> =>
  request<ApiMemberResponse>(`/squads/${squadId}/members`, {
    method: 'POST',
    body: JSON.stringify({ employeeId }),
  });

export const removeSquadMember = (
  squadId: string,
  employeeId: string,
): Promise<void> =>
  request<void>(`/squads/${squadId}/members/${employeeId}`, {
    method: 'DELETE',
  });

export const updateSquadStatus = (
  squadId: string,
  status: 'FINALIZED' | 'ABANDONED',
): Promise<ApiSquad> =>
  request<ApiSquad>(`/squads/${squadId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const resetSquad = (squadId: string): Promise<{ id: string; filledSeats: number }> =>
  request<{ id: string; filledSeats: number }>(`/squads/${squadId}/reset`, {
    method: 'POST',
  });
