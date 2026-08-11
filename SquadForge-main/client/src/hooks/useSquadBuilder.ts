import { useCallback } from 'react';

import { useSquad } from '../context/SquadContext';
import {
  createDemand,
  scoreDemand,
  createSquad,
  addSquadMember,
  removeSquadMember,
  resetSquad,
  updateSquadStatus,
} from '../services/api-client';

import type { AvailabilityLabel, Candidate, RankedCandidate, SquadMember } from '../types';
import type { ApiRankedCandidate } from '../services/api-client';

export interface UseSquadBuilderReturn {
  handleGenerate: () => void;
  handleAssign: (candidateId: string) => void;
  handleRemoveMember: (candidateId: string) => void;
  handleReset: () => void;
  handleFinalize: () => void;
  handleConfirmFinalize: () => void;
  clearWarning: () => void;
}

// Map API response candidate shape → frontend RankedCandidate type
const mapApiCandidate = (r: ApiRankedCandidate): RankedCandidate => {
  const candidate: Candidate = {
    id: r.candidateId,
    fullName: r.name,
    primaryRole: r.primaryRole as Candidate['primaryRole'],
    currentAllocationPercentage: r.currentAllocationPercentage,
    availabilityDate: new Date().toISOString(), // not needed for display
    geographicLocation: '',
    avatarInitials: r.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
    avatarColor: AVATAR_COLORS[Math.abs(hashStr(r.candidateId)) % AVATAR_COLORS.length] ?? '#0033a0',
    skills: [],
  };

  return {
    candidate,
    breakdown: {
      sSkill: r.breakdown.sSkill,
      sAvail: r.breakdown.sAvail,
      sRole: r.breakdown.sRole,
      sTotal: r.sTotal,
    },
    availabilityLabel: r.availabilityLabel as AvailabilityLabel,
    reason: r.reason,
    skillsMatched: r.skillsMatched,
    skillsMissing: r.skillsMissing,
  };
};

// Deterministic colour from candidate id
const hashStr = (s: string): number =>
  s.split('').reduce((h, c) => (Math.imul(31, h) + c.charCodeAt(0)) | 0, 0);

const AVATAR_COLORS = [
  '#0033a0', '#006d2f', '#db9f00', '#7c3aed',
  '#0891b2', '#dc2626', '#059669', '#9333ea',
  '#0f766e', '#b45309', '#1d4ed8', '#be185d',
];

export const useSquadBuilder = (): UseSquadBuilderReturn => {
  const { state, dispatch } = useSquad();

  // -------------------------------------------------------------------------
  // Generate: POST /api/demands → POST /api/score
  // -------------------------------------------------------------------------
  const handleGenerate = useCallback((): void => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_API_ERROR', payload: null });

    const { demand } = state;

    const run = async (): Promise<void> => {
      try {
        // 1. Persist demand
        const createdDemand = await createDemand({
          businessDomain: demand.businessDomain,
          projectCode: demand.projectCode,
          squadIntent: demand.squadIntent,
          requiredRole: demand.requiredRole as string,
          requiredSkills: demand.requiredSkills,
          urgency: demand.urgency as string,
          durationWeeks: demand.durationWeeks as number,
        });

        dispatch({ type: 'SET_DEMAND_ID', payload: createdDemand.id });

        // 2. Score against the full employee pool
        const scoreResult = await scoreDemand(createdDemand.id);

        const ranked: RankedCandidate[] = scoreResult.ranked.map(mapApiCandidate);
        dispatch({ type: 'SET_RANKED', payload: ranked });
        dispatch({ type: 'SET_NAV', payload: 'queue' });
      } catch (err) {
        console.error('[handleGenerate] Failed:', err);
        dispatch({
          type: 'SET_API_ERROR',
          payload: err instanceof Error ? err.message : 'Unable to generate recommendations.',
        });
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    void run();
  }, [state, dispatch]);

  // -------------------------------------------------------------------------
  // Assign: create squad on first assign, then POST /api/squads/:id/members
  // -------------------------------------------------------------------------
  const handleAssign = useCallback(
    (candidateId: string): void => {
      if (state.squadMembers.some((m) => m.candidate.id === candidateId)) {
        dispatch({
          type: 'SET_DUPLICATE_WARNING',
          payload: 'Candidate is already in the proposed squad.',
        });
        setTimeout(() => dispatch({ type: 'SET_DUPLICATE_WARNING', payload: null }), 3000);
        return;
      }

      const rankedCandidate = state.ranked.find((r) => r.candidate.id === candidateId);
      if (!rankedCandidate) return;

      const member: SquadMember = {
        candidate: rankedCandidate.candidate,
        breakdown: rankedCandidate.breakdown,
        availabilityLabel: rankedCandidate.availabilityLabel,
      };

      // Optimistic UI update — add to local state immediately
      dispatch({ type: 'ASSIGN_MEMBER', payload: member });

      // Persist to API in background
      const persist = async (): Promise<void> => {
        try {
          let { squadId } = state;

          // Create squad workspace on first member assignment
          if (!squadId) {
            const demandId = state.demandId;
            if (!demandId) return; // no demand yet — shouldn't happen
            const squad = await createSquad({
              demandId,
              squadName: `${state.demand.projectCode} Squad`,
            });
            squadId = squad.id;
            dispatch({ type: 'SET_SQUAD_ID', payload: squadId });
          }

          await addSquadMember(squadId, candidateId);
        } catch (err) {
          console.error('[handleAssign] API sync failed:', err);
          // Revert optimistic update on failure
          dispatch({ type: 'REMOVE_MEMBER', payload: candidateId });
          dispatch({
            type: 'SET_DUPLICATE_WARNING',
            payload: err instanceof Error ? err.message : 'Failed to assign candidate.',
          });
          setTimeout(() => dispatch({ type: 'SET_DUPLICATE_WARNING', payload: null }), 4000);
        }
      };

      void persist();
    },
    [state, dispatch],
  );

  // -------------------------------------------------------------------------
  // Remove member: DELETE /api/squads/:id/members/:employeeId
  // -------------------------------------------------------------------------
  const handleRemoveMember = useCallback(
    (candidateId: string): void => {
      // Optimistic removal
      dispatch({ type: 'REMOVE_MEMBER', payload: candidateId });

      const { squadId } = state;
      if (!squadId) return;

      const persist = async (): Promise<void> => {
        try {
          await removeSquadMember(squadId, candidateId);
        } catch (err) {
          console.error('[handleRemoveMember] API sync failed:', err);
          // Re-add on failure
          const member = state.squadMembers.find((m) => m.candidate.id === candidateId);
          if (member) dispatch({ type: 'ASSIGN_MEMBER', payload: member });
        }
      };

      void persist();
    },
    [state, dispatch],
  );

  // -------------------------------------------------------------------------
  // Reset: POST /api/squads/:id/reset
  // -------------------------------------------------------------------------
  const handleReset = useCallback((): void => {
    dispatch({ type: 'RESET_SQUAD' });

    const { squadId } = state;
    if (!squadId) return;

    const persist = async (): Promise<void> => {
      try {
        await resetSquad(squadId);
      } catch (err) {
        console.error('[handleReset] API sync failed:', err);
      }
    };

    void persist();
  }, [state, dispatch]);

  // -------------------------------------------------------------------------
  // Finalize: show summary screen (PATCH status happens on confirm)
  // -------------------------------------------------------------------------
  const handleFinalize = useCallback((): void => {
    dispatch({ type: 'SET_SHOW_SUMMARY', payload: true });
    dispatch({ type: 'SET_NAV', payload: 'queue' });
  }, [dispatch]);

  // -------------------------------------------------------------------------
  // Confirm finalize: PATCH /api/squads/:id/status → FINALIZED
  // -------------------------------------------------------------------------
  const handleConfirmFinalize = useCallback((): void => {
    dispatch({ type: 'SET_SQUAD_CONFIRMED' });

    const { squadId } = state;
    if (!squadId) return;

    const persist = async (): Promise<void> => {
      try {
        await updateSquadStatus(squadId, 'FINALIZED');
      } catch (err) {
        console.error('[handleConfirmFinalize] API sync failed:', err);
      }
    };

    void persist();
  }, [state, dispatch]);

  const clearWarning = useCallback((): void => {
    dispatch({ type: 'SET_DUPLICATE_WARNING', payload: null });
  }, [dispatch]);

  return {
    handleGenerate,
    handleAssign,
    handleRemoveMember,
    handleReset,
    handleFinalize,
    handleConfirmFinalize,
    clearWarning,
  };
};
