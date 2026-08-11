import React, { useState, useMemo } from 'react';

import { cn } from '../lib/cn';
import { MOCK_CANDIDATES } from '../data/mockCandidates';

const getAllocStyle = (pct: number): string => {
  if (pct === 0) return 'text-green-squad bg-green-bg';
  if (pct <= 50) return 'text-gold bg-gold-bg';
  return 'text-error bg-error-bg';
};

export const TeamConfig = (): React.ReactElement => {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return MOCK_CANDIDATES;
    const q = search.toLowerCase();
    return MOCK_CANDIDATES.filter(
      (c) =>
        c.fullName.toLowerCase().includes(q) ||
        c.primaryRole.toLowerCase().includes(q) ||
        c.geographicLocation.toLowerCase().includes(q) ||
        c.skills.some((s) => s.skill.toLowerCase().includes(q)),
    );
  }, [search]);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Team Config</h1>
        <p className="text-sm text-navy/60 mt-1">
          Mock candidate pool used for prototype scoring. {MOCK_CANDIDATES.length} engineers configured.
        </p>
      </header>

      {/* Scoring config */}
      <section aria-label="Scoring configuration" className="bg-white border border-gray-200 rounded-card p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-sm font-bold text-navy">Scoring Configuration</h2>
          <span className="text-[10px] font-mono text-navy/40 bg-navy-tint px-2 py-1 rounded">
            Read-only (prototype)
          </span>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {[
            { label: 'Skills Weight', value: '50%', desc: 'Skill match across required competencies' },
            { label: 'Availability Weight', value: '30%', desc: 'Current allocation bracket scoring' },
            { label: 'Role Fit Weight', value: '20%', desc: 'Exact vs adjacent role match' },
          ].map((w) => (
            <div key={w.label} className="text-center p-4 bg-navy-tint rounded-card">
              <p className="text-3xl font-display font-bold text-navy">{w.value}</p>
              <p className="text-xs font-semibold text-navy mt-1">{w.label}</p>
              <p className="text-[10px] text-navy/50 mt-1 leading-relaxed">{w.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Search */}
      <div className="mb-4">
        <label htmlFor="teamSearch" className="sr-only">Search candidates</label>
        <input
          id="teamSearch"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, role, location, or skill..."
          className="w-full max-w-sm px-3 py-2 text-sm border border-gray-200 rounded-input bg-surface
            focus:outline-none focus:border-navy focus:ring-1 focus:ring-green-squad/30 placeholder:text-navy/30"
        />
      </div>

      {/* Candidate table */}
      <section aria-label="Candidate pool">
        <div className="bg-white border border-gray-200 rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs" aria-label="Mock candidate pool">
              <thead>
                <tr className="bg-navy-tint border-b border-gray-200">
                  {['Engineer', 'Role', 'Skills', 'Allocation', 'Location', 'Available'].map((h) => (
                    <th
                      key={h}
                      scope="col"
                      className="text-left px-4 py-3 text-[10px] font-mono text-navy/50 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-surface transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0"
                          style={{ backgroundColor: c.avatarColor }}
                          aria-hidden="true"
                        >
                          {c.avatarInitials}
                        </div>
                        <div>
                          <p className="font-semibold text-navy">{c.fullName}</p>
                          <p className="text-[10px] font-mono text-navy/40">{c.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-navy-tint text-navy font-mono text-[10px] rounded">
                        {c.primaryRole}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1 max-w-xs" role="list" aria-label={`${c.fullName} skills`}>
                        {c.skills.map((s) => (
                          <span
                            key={s.skill}
                            role="listitem"
                            title={`Level ${s.proficiencyLevel}`}
                            className={cn(
                              'px-1.5 py-0.5 rounded text-[9px] font-medium',
                              s.proficiencyLevel >= 4
                                ? 'bg-green-bg text-green-squad'
                                : 'bg-gray-100 text-navy/60',
                            )}
                          >
                            {s.skill} L{s.proficiencyLevel}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('px-2 py-0.5 text-[10px] font-bold rounded', getAllocStyle(c.currentAllocationPercentage))}>
                        {c.currentAllocationPercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-navy/60">{c.geographicLocation}</td>
                    <td className="px-4 py-3 font-mono text-navy/60">
                      {new Date(c.availabilityDate).toLocaleDateString('en-ZA', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <p className="text-center py-8 text-navy/50 text-sm">No candidates match your search.</p>
          )}
        </div>
      </section>

      <p className="text-[10px] font-mono text-navy/30 mt-3 text-right" aria-label="Last updated">
        Last updated: {new Date().toLocaleString()} · Mock data only
      </p>
    </div>
  );
};
