import React, { useState, useMemo } from 'react';

import { useSquad } from '../context/SquadContext';
import { useSquadBuilder } from '../hooks/useSquadBuilder';
import { cn } from '../lib/cn';

import { CandidateCard } from './CandidateCard';
import { BarsArrowDownIcon, FunnelIcon, XMarkIcon } from './icons';

type SortKey = 'sTotal' | 'sSkill' | 'sAvail' | 'sRole';

interface SortOption {
  value: SortKey;
  label: string;
}

const SORT_OPTIONS: SortOption[] = [
  { value: 'sTotal', label: 'Suitability' },
  { value: 'sSkill', label: 'Skills Match' },
  { value: 'sAvail', label: 'Availability' },
  { value: 'sRole', label: 'Role Fit' },
];

const URGENCY_COLORS: Record<string, string> = {
  LOW: 'bg-green-bg text-green-squad',
  MEDIUM: 'bg-navy-tint text-navy',
  HIGH: 'bg-gold-bg text-gold',
  CRITICAL: 'bg-error-bg text-error',
};

const ROLES = ['FRONTEND', 'BACKEND', 'FULLSTACK', 'DESIGN', 'QA', 'DATA', 'PLATFORM'] as const;

export const ResourceQueue = (): React.ReactElement => {
  const { state } = useSquad();
  const { handleAssign, handleRemoveMember, handleReset, handleFinalize, clearWarning } =
    useSquadBuilder();
  const { demand, ranked, squadMembers, searchQuery, duplicateWarning } = state;

  const [sortKey, setSortKey] = useState<SortKey>('sTotal');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [filterRole, setFilterRole] = useState('');
  const [filterAvail, setFilterAvail] = useState('');

  const assignedIds = new Set(squadMembers.map((m) => m.candidate.id));

  const squadVelocity = useMemo((): string => {
    if (squadMembers.length === 0) return '0.0';
    const avg = squadMembers.reduce((sum, m) => sum + m.breakdown.sTotal, 0) / squadMembers.length;
    return (avg / 10).toFixed(1);
  }, [squadMembers]);

  const filtered = useMemo(() => {
    let result = [...ranked];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.candidate.fullName.toLowerCase().includes(q) ||
          r.candidate.primaryRole.toLowerCase().includes(q) ||
          r.candidate.skills.some((s) => s.skill.toLowerCase().includes(q)),
      );
    }

    if (filterRole) {
      result = result.filter((r) => r.candidate.primaryRole === filterRole);
    }

    if (filterAvail === 'now') {
      result = result.filter((r) => r.candidate.currentAllocationPercentage === 0);
    } else if (filterAvail === 'soon') {
      result = result.filter((r) => r.candidate.currentAllocationPercentage <= 50);
    }

    return result.sort((a, b) => b.breakdown[sortKey] - a.breakdown[sortKey]);
  }, [ranked, searchQuery, sortKey, filterRole, filterAvail]);

  const hasFilters = Boolean(filterRole || filterAvail);

  const clearFilters = (): void => {
    setFilterRole('');
    setFilterAvail('');
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Left demand panel */}
        <aside
          className="lg:w-72 xl:w-80 flex-shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 overflow-y-auto p-5 space-y-5"
          aria-label="Active demand criteria"
        >
          <div>
            <h2 className="font-display text-base font-bold text-navy mb-1">Active Demand</h2>
            <p className="text-xs text-navy/50">Scoring against the criteria below</p>
          </div>

          <dl className="space-y-3 text-xs">
            <div>
              <dt className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-0.5">Project Code</dt>
              <dd className="font-mono font-semibold text-navy">{demand.projectCode}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-0.5">Business Domain</dt>
              <dd className="font-medium text-navy">{demand.businessDomain}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-0.5">Squad Intent</dt>
              <dd className="text-navy/70 leading-relaxed">{demand.squadIntent}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-0.5">Urgency</dt>
              <dd>
                <span className={cn('px-2 py-0.5 text-[10px] font-bold rounded uppercase', URGENCY_COLORS[demand.urgency] ?? '')}>
                  {demand.urgency}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-0.5">Duration</dt>
              <dd className="font-medium text-navy">{demand.durationWeeks} weeks</dd>
            </div>
          </dl>

          <div>
            <p className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-2">Required Competencies</p>
            <div className="flex flex-wrap gap-1.5" role="list" aria-label="Required skills">
              {demand.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  role="listitem"
                  className="px-2 py-0.5 text-[10px] font-medium bg-green-bg text-green-squad rounded-full border border-green-squad/20"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-navy-tint rounded-card p-4 space-y-2">
            <p className="text-[10px] font-mono text-navy/50 uppercase tracking-wider mb-2">Scoring Weights</p>
            {[
              { label: 'Skills', pct: 50, color: 'bg-navy' },
              { label: 'Availability', pct: 30, color: 'bg-navy-container' },
              { label: 'Role', pct: 20, color: 'bg-green-squad' },
            ].map((w) => (
              <div key={w.label} className="flex items-center gap-2">
                <span className="text-xs text-navy/60 w-20">{w.label}</span>
                <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div className={cn('h-full rounded-full', w.color)} style={{ width: `${w.pct}%` }} />
                </div>
                <span className="text-xs font-mono font-bold text-navy w-8 text-right">{w.pct}%</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main recommendation area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Queue header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-white gap-3 flex-wrap">
            <div>
              <h2 className="font-display font-bold text-navy">Recommendation Queue</h2>
              <p className="text-xs text-navy/50" aria-live="polite">{filtered.length} candidates ranked</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Filter */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowFilterMenu(!showFilterMenu); setShowSortMenu(false); }}
                  aria-expanded={showFilterMenu}
                  aria-label="Filter candidates"
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-input border transition-colors',
                    hasFilters
                      ? 'border-navy bg-navy text-white'
                      : 'border-gray-200 text-navy/60 hover:border-navy hover:text-navy bg-white',
                  )}
                >
                  <FunnelIcon />
                  Filter {hasFilters && '•'}
                </button>
                {showFilterMenu && (
                  <div
                    role="dialog"
                    aria-label="Filter options"
                    className="absolute right-0 top-full mt-1 w-52 bg-white border border-gray-200 rounded-card shadow-md z-20 p-3 space-y-3"
                  >
                    <div>
                      <label htmlFor="filterRole" className="text-[10px] font-mono text-navy/40 uppercase block mb-1">Role</label>
                      <select
                        id="filterRole"
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                        className="w-full text-xs border border-gray-200 rounded-input px-2 py-1.5 bg-surface text-navy focus:outline-none focus:border-navy"
                      >
                        <option value="">All roles</option>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="filterAvail" className="text-[10px] font-mono text-navy/40 uppercase block mb-1">Availability</label>
                      <select
                        id="filterAvail"
                        value={filterAvail}
                        onChange={(e) => setFilterAvail(e.target.value)}
                        className="w-full text-xs border border-gray-200 rounded-input px-2 py-1.5 bg-surface text-navy focus:outline-none focus:border-navy"
                      >
                        <option value="">Any availability</option>
                        <option value="now">Available Now (0%)</option>
                        <option value="soon">Available Soon (≤50%)</option>
                      </select>
                    </div>
                    {hasFilters && (
                      <button type="button" onClick={clearFilters} className="text-xs text-error hover:underline focus:outline-none">
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Sort */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => { setShowSortMenu(!showSortMenu); setShowFilterMenu(false); }}
                  aria-expanded={showSortMenu}
                  aria-label={`Sort by: ${SORT_OPTIONS.find((o) => o.value === sortKey)?.label}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-input border border-gray-200 text-navy/60 hover:border-navy hover:text-navy bg-white transition-colors"
                >
                  <BarsArrowDownIcon />
                  Rank by: {SORT_OPTIONS.find((o) => o.value === sortKey)?.label}
                </button>
                {showSortMenu && (
                  <div
                    role="listbox"
                    aria-label="Sort options"
                    className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-card shadow-md z-20 py-1"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        role="option"
                        aria-selected={sortKey === o.value}
                        onClick={() => { setSortKey(o.value); setShowSortMenu(false); }}
                        className={cn(
                          'w-full text-left px-3 py-2 text-xs transition-colors',
                          sortKey === o.value ? 'bg-navy-tint text-navy font-semibold' : 'text-navy/60 hover:bg-surface',
                        )}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Duplicate warning */}
          {duplicateWarning && (
            <div
              role="alert"
              aria-live="polite"
              className="mx-6 mt-4 flex items-center justify-between bg-gold-bg border border-gold/30 rounded-card px-4 py-2.5"
            >
              <p className="text-xs font-medium text-gold">{duplicateWarning}</p>
              <button
                type="button"
                onClick={clearWarning}
                aria-label="Dismiss warning"
                className="text-gold/60 hover:text-gold ml-3 focus:outline-none focus:ring-1 focus:ring-gold/40 rounded"
              >
                <XMarkIcon />
              </button>
            </div>
          )}

          {/* Cards grid */}
          <div className="flex-1 overflow-y-auto p-6">
            {ranked.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <div className="w-16 h-16 rounded-full bg-navy-tint flex items-center justify-center mb-4" aria-hidden="true">
                  <span className="text-2xl">👥</span>
                </div>
                <p className="text-navy font-semibold mb-1">No recommendations yet</p>
                <p className="text-sm text-navy/50">Capture demand details and generate recommendations.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-16">
                <p className="text-navy font-semibold mb-1">No candidates match filters</p>
                <button type="button" onClick={clearFilters} className="text-sm text-navy/50 hover:text-navy underline focus:outline-none">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4" role="list" aria-label="Candidate recommendations">
                {filtered.map((r, idx) => (
                  <div key={r.candidate.id} role="listitem">
                    <CandidateCard
                      ranked={r}
                      rank={idx + 1}
                      isAssigned={assignedIds.has(r.candidate.id)}
                      onAssign={handleAssign}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky squad footer */}
      <footer
        className={cn(
          'flex-shrink-0 border-t border-gray-200 bg-white transition-all duration-200',
          squadMembers.length > 0 ? 'shadow-lg' : '',
        )}
        aria-label="Proposed delivery squad"
        aria-live="polite"
      >
        <div className="px-6 py-3 flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <p className="text-xs font-bold text-navy font-display">Proposed Delivery Squad</p>
                <p className="text-[10px] text-navy/50 font-mono">
                  {squadMembers.length} of 5 seats filled ({Math.round((squadMembers.length / 5) * 100)}%)
                </p>
              </div>

              {squadMembers.length > 0 ? (
                <div className="flex items-center">
                  <div className="flex -space-x-2" role="list" aria-label="Squad members">
                    {squadMembers.slice(0, 4).map((m) => (
                      <button
                        key={m.candidate.id}
                        role="listitem"
                        type="button"
                        onClick={() => handleRemoveMember(m.candidate.id)}
                        aria-label={`Remove ${m.candidate.fullName} from squad`}
                        className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center
                          text-white text-[10px] font-bold hover:ring-2 hover:ring-error/50 transition-all flex-shrink-0
                          focus:outline-none focus:ring-2 focus:ring-error/50"
                        style={{ backgroundColor: m.candidate.avatarColor }}
                      >
                        {m.candidate.avatarInitials}
                      </button>
                    ))}
                    {squadMembers.length > 4 && (
                      <div
                        className="w-7 h-7 rounded-full border-2 border-white bg-navy flex items-center justify-center text-white text-[9px] font-bold"
                        aria-label={`${squadMembers.length - 4} more members`}
                      >
                        +{squadMembers.length - 4}
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-navy/40 ml-2 hidden sm:block" aria-hidden="true">
                    click avatar to remove
                  </span>
                </div>
              ) : (
                <p className="text-xs text-navy/40">No candidates selected yet.</p>
              )}
            </div>
          </div>

          {squadMembers.length > 0 && (
            <div className="hidden sm:flex flex-col items-center px-4 border-l border-gray-100" aria-label={`Squad velocity: ${squadVelocity}`}>
              <p className="text-[10px] text-navy/40 font-mono uppercase" aria-hidden="true">Velocity</p>
              <p className="text-lg font-display font-bold text-navy leading-none">{squadVelocity}</p>
              <p className="text-[10px] text-green-squad" aria-hidden="true">↑ trending</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            {squadMembers.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 text-xs font-semibold border border-gray-200 rounded-input text-navy/60
                  hover:border-error hover:text-error transition-colors focus:outline-none focus:ring-2 focus:ring-error/30"
              >
                Reset Proposal
              </button>
            )}
            <button
              type="button"
              onClick={handleFinalize}
              disabled={squadMembers.length === 0}
              aria-disabled={squadMembers.length === 0}
              className="px-5 py-2 text-xs font-semibold rounded-input bg-green-squad text-white
                hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/50
                disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Finalize Squad
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
