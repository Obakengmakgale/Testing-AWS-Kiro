import { useState } from 'react';

import { useSquad } from '../context/SquadContext';

import type { DemandForm } from '../types';

export interface FieldErrors {
  squadIntent?: string;
  projectCode?: string;
  urgency?: string;
  businessDomain?: string;
  durationWeeks?: string;
  requiredRole?: string;
  requiredSkills?: string;
}

export interface UseDemandFormReturn {
  errors: FieldErrors;
  updateField: (field: keyof DemandForm, value: unknown) => void;
  validate: () => boolean;
  clearError: (field: keyof FieldErrors) => void;
}

export const useDemandForm = (): UseDemandFormReturn => {
  const { state, dispatch } = useSquad();
  const [errors, setErrors] = useState<FieldErrors>({});

  const updateField = (field: keyof DemandForm, value: unknown): void => {
    dispatch({ type: 'SET_DEMAND', payload: { ...state.demand, [field]: value } });
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const clearError = (field: keyof FieldErrors): void => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const { demand } = state;
    const e: FieldErrors = {};
    if (!demand.squadIntent.trim()) e.squadIntent = 'Enter a squad intent.';
    if (!demand.projectCode.trim()) e.projectCode = 'Enter a project code.';
    if (!demand.urgency) e.urgency = 'Select an urgency level.';
    if (!demand.businessDomain.trim()) e.businessDomain = 'Select a business domain.';
    if (!demand.durationWeeks) e.durationWeeks = 'Enter an expected duration.';
    if (!demand.requiredRole) e.requiredRole = 'Select a required role.';
    if (demand.requiredSkills.length === 0) e.requiredSkills = 'Add at least one required competency.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return { errors, updateField, validate, clearError };
};
