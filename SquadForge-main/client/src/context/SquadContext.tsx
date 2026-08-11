import React, { createContext, useContext, useReducer } from 'react';

import type { RankedCandidate, SquadMember, DemandForm, NavItem } from '../types';

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

export interface AppState {
  activeNav: NavItem;
  searchQuery: string;
  demand: DemandForm;
  demandId: string | null;   // ID returned from POST /api/demands
  squadId: string | null;    // ID returned from POST /api/squads
  ranked: RankedCandidate[];
  loading: boolean;
  apiError: string | null;
  squadMembers: SquadMember[];
  showSummary: boolean;
  squadConfirmed: boolean;
  duplicateWarning: string | null;
  employeeCount: number;     // live count from /api/employees
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type AppAction =
  | { type: 'SET_NAV'; payload: NavItem }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'SET_DEMAND'; payload: DemandForm }
  | { type: 'SET_DEMAND_ID'; payload: string }
  | { type: 'SET_SQUAD_ID'; payload: string | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_API_ERROR'; payload: string | null }
  | { type: 'SET_RANKED'; payload: RankedCandidate[] }
  | { type: 'ASSIGN_MEMBER'; payload: SquadMember }
  | { type: 'REMOVE_MEMBER'; payload: string }
  | { type: 'RESET_SQUAD' }
  | { type: 'SET_SHOW_SUMMARY'; payload: boolean }
  | { type: 'SET_SQUAD_CONFIRMED' }
  | { type: 'SET_DUPLICATE_WARNING'; payload: string | null }
  | { type: 'SET_EMPLOYEE_COUNT'; payload: number };

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

export const EMPTY_DEMAND: DemandForm = {
  squadIntent: '',
  projectCode: '',
  businessDomain: '',
  urgency: '',
  durationWeeks: '',
  requiredRole: '',
  requiredSkills: [],
};

const initialState: AppState = {
  activeNav: 'demand',
  searchQuery: '',
  demand: EMPTY_DEMAND,
  demandId: null,
  squadId: null,
  ranked: [],
  loading: false,
  apiError: null,
  squadMembers: [],
  showSummary: false,
  squadConfirmed: false,
  duplicateWarning: null,
  employeeCount: 0,
};

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_NAV':
      return { ...state, activeNav: action.payload, showSummary: false };
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload };
    case 'SET_DEMAND':
      return { ...state, demand: action.payload };
    case 'SET_DEMAND_ID':
      return { ...state, demandId: action.payload };
    case 'SET_SQUAD_ID':
      return { ...state, squadId: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_API_ERROR':
      return { ...state, apiError: action.payload, loading: false };
    case 'SET_RANKED':
      return { ...state, ranked: action.payload, loading: false };
    case 'ASSIGN_MEMBER':
      return { ...state, squadMembers: [...state.squadMembers, action.payload] };
    case 'REMOVE_MEMBER':
      return {
        ...state,
        squadMembers: state.squadMembers.filter((m) => m.candidate.id !== action.payload),
      };
    case 'RESET_SQUAD':
      return { ...state, squadMembers: [], squadConfirmed: false, squadId: null };
    case 'SET_SHOW_SUMMARY':
      return { ...state, showSummary: action.payload };
    case 'SET_SQUAD_CONFIRMED':
      return { ...state, squadConfirmed: true };
    case 'SET_DUPLICATE_WARNING':
      return { ...state, duplicateWarning: action.payload };
    case 'SET_EMPLOYEE_COUNT':
      return { ...state, employeeCount: action.payload };
    default:
      return state;
  }
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface SquadContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const SquadContext = createContext<SquadContextValue | undefined>(undefined);

interface SquadProviderProps {
  children: React.ReactNode;
}

export const SquadProvider = ({ children }: SquadProviderProps): React.ReactElement => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <SquadContext.Provider value={{ state, dispatch }}>
      {children}
    </SquadContext.Provider>
  );
};

export const useSquad = (): SquadContextValue => {
  const ctx = useContext(SquadContext);
  if (!ctx) throw new Error('useSquad must be used within SquadProvider');
  return ctx;
};
