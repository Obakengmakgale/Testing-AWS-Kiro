import React from 'react';

import { useSquad } from '../context/SquadContext';
import { cn } from '../lib/cn';
import { MOCK_CANDIDATES } from '../data/mockCandidates';

const ROLE_COLORS: Record<string, string> = {
  FRONTEND: '#0033a0',
  BACKEND: '#006d2f',
  FULLSTACK: '#00216e',
  DESIGN: '#9333ea',
  QA: '#0891b2',
  DATA: '#dc2626',
  PLATFORM: '#059669',
};

const SCORE_BUCKETS = [
  { label: '90–100%', min: 90, max: 100 },
  { label: '70–89%', min: 70, max: 89 },
  { label: '50–69%', min: 50, max: 69 },
  { label: '0–49%', min: 0, max: 49 },
] as const;

export const Analytics = (): React.ReactElement => {
  const { state } = useSquad();
  const { ranked, squadMembers } = state;

  const total = MOCK_CANDIDATES.length;

  const avgSuitability =
    ranked.length > 0
      ? Math.round(ranked.reduce((s, r) => s + r.breakdown.sTotal, 0) / ranked.length)
      : 0;

  const availableNow = MOCK_CANDIDATES.filter(
    (c) => c.currentAllocationPercentage === 0,
  ).length;

  const roleCounts = MOCK_CANDIDATES.reduce<Record<string, number>>((acc, c) => {
    acc[c.primaryRole] = (acc[c.primaryRole] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Analytics</h1>
        <p className="text-sm text-navy/60 mt-1">Recommendation and squad composition outcomes.</p>
      </header>

      {/* KPI cards */}
      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Candidates', value: String(total), color: 'text-navy', bg: 'bg-navy-tint' },
          {
            label: 'Average Suitability',
            value: ranked.length > 0 ? `${avgSuitability}%` : '—',
            color: 'text-green-squad',
            bg: 'bg-green-bg',
          },
          { label: 'Available Now', value: String(availableNow), color: 'text-navy', bg: 'bg-navy-tint' },
          {
            label: 'Squad Seats Filled',
            value: `${squadMembers.length}/5`,
            color: squadMembers.length > 0 ? 'text-green-squad' : 'text-navy/40',
            bg: squadMembers.length > 0 ? 'bg-green-bg' : 'bg-navy-tint',
          },
        ].map((kpi) => (
          <div key={kpi.label} className={cn('rounded-card p-5', kpi.bg)}>
            <p className="text-[10px] font-mono text-navy/50 uppercase tracking-wider mb-1">{kpi.label}</p>
            <p className={cn('text-3xl font-display font-bold', kpi.color)}>{kpi.value}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Suitability distribution */}
        <section aria-label="Suitability distribution" className="bg-white border border-gray-200 rounded-card p-5">
          <h2 className="font-display text-sm font-bold text-navy mb-4">Suitability Distribution</h2>
          {ranked.length === 0 ? (
            <p className="text-xs text-navy/40 text-center py-6">
              No analytics yet. Generate recommendations to populate this view.
            </p>
          ) : (
            <div className="space-y-3">
              {SCORE_BUCKETS.map((b) => {
                const count = ranked.filter(
                  (r) => r.breakdown.sTotal >= b.min && r.breakdown.sTotal <= b.max,
                ).length;
                const pct = ranked.length > 0 ? (count / ranked.length) * 100 : 0;
                return (
                  <div key={b.label} className="flex items-center gap-3">
                    <span className="text-xs text-navy/60 w-16 flex-shrink-0 font-mono">{b.label}</span>
                    <div
                      className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={count}
                      aria-valuemin={0}
                      aria-valuemax={ranked.length}
                      aria-label={`${b.label}: ${count} candidates`}
                    >
                      <div
                        className="h-full bg-navy rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-navy font-semibold w-6 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Role coverage */}
        <section aria-label="Role coverage" className="bg-white border border-gray-200 rounded-card p-5">
          <h2 className="font-display text-sm font-bold text-navy mb-4">Role Coverage</h2>
          <div className="space-y-3">
            {Object.entries(roleCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([role, count]) => (
                <div key={role} className="flex items-center gap-3">
                  <span className="text-xs text-navy/60 w-20 flex-shrink-0 font-mono">{role}</span>
                  <div
                    className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={count}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-label={`${role}: ${count} engineers`}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${(count / total) * 100}%`,
                        backgroundColor: ROLE_COLORS[role] ?? '#00216e',
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono text-navy font-semibold w-6 text-right">{count}</span>
                </div>
              ))}
          </div>
        </section>

        {/* Top candidates */}
        {ranked.length > 0 && (
          <section aria-label="Top ranked candidates" className="bg-white border border-gray-200 rounded-card p-5 lg:col-span-2">
            <h2 className="font-display text-sm font-bold text-navy mb-4">Top Ranked Candidates</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs" aria-label="Top 5 ranked candidates">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Rank', 'Name', 'Role', 'Suitability', 'Skills', 'Avail', 'Role Fit'].map((h) => (
                      <th key={h} scope="col" className="text-left pb-2 text-[10px] font-mono text-navy/40 uppercase pr-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {ranked.slice(0, 5).map((r, i) => (
                    <tr key={r.candidate.id} className="hover:bg-surface">
                      <td className="py-2.5 pr-4 font-mono font-bold text-navy/40">#{i + 1}</td>
                      <td className="py-2.5 pr-4">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0"
                            style={{ backgroundColor: r.candidate.avatarColor }}
                            aria-hidden="true"
                          >
                            {r.candidate.avatarInitials}
                          </div>
                          <span className="font-semibold text-navy">{r.candidate.fullName}</span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className="font-mono text-navy/60 text-[10px] bg-navy-tint px-1.5 py-0.5 rounded">
                          {r.candidate.primaryRole}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 font-display font-bold text-green-squad">{r.breakdown.sTotal}%</td>
                      <td className="py-2.5 pr-4 font-mono text-navy/60">{Math.round((r.breakdown.sSkill / 100) * 50)}/50</td>
                      <td className="py-2.5 pr-4 font-mono text-navy/60">{Math.round((r.breakdown.sAvail / 100) * 30)}/30</td>
                      <td className="py-2.5 font-mono text-navy/60">{Math.round((r.breakdown.sRole / 100) * 20)}/20</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
