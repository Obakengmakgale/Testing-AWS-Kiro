import React from 'react';

import { useSquad } from '../context/SquadContext';
import { useSquadBuilder } from '../hooks/useSquadBuilder';
import { cn } from '../lib/cn';
import type { AvailabilityLabel } from '../types';

import { ArrowDownTrayIcon, CheckIcon, TrashIcon } from './icons';

const URGENCY_COLORS: Record<string, string> = {
  LOW: 'bg-green-bg text-green-squad',
  MEDIUM: 'bg-navy-tint text-navy',
  HIGH: 'bg-gold-bg text-gold',
  CRITICAL: 'bg-error-bg text-error',
};

const AVAIL_COLORS: Record<AvailabilityLabel, string> = {
  'Available Now': 'text-green-squad',
  'Next Mon': 'text-gold',
  '2 Week Notice': 'text-gold',
  Limited: 'text-error',
};

interface SquadSummaryProps {
  onBack: () => void;
}

export const SquadSummary = ({ onBack }: SquadSummaryProps): React.ReactElement => {
  const { state } = useSquad();
  const { handleRemoveMember, handleConfirmFinalize } = useSquadBuilder();
  const { demand, squadMembers, squadConfirmed } = state;

  const velocity =
    squadMembers.length > 0
      ? (squadMembers.reduce((s, m) => s + m.breakdown.sTotal, 0) / squadMembers.length / 10).toFixed(1)
      : '0.0';

  const avgSuitability =
    squadMembers.length > 0
      ? Math.round(squadMembers.reduce((s, m) => s + m.breakdown.sTotal, 0) / squadMembers.length)
      : 0;

  const handleExport = (): void => {
    const lines = [
      `SquadForge Export — ${new Date().toLocaleDateString()}`,
      `Project: ${demand.projectCode} | Domain: ${demand.businessDomain}`,
      `Intent: ${demand.squadIntent}`,
      `Urgency: ${demand.urgency} | Duration: ${demand.durationWeeks} weeks`,
      '',
      'Squad Members:',
      ...squadMembers.map(
        (m) => `  - ${m.candidate.fullName} (${m.candidate.primaryRole}) — ${m.breakdown.sTotal}% suitability`,
      ),
      '',
      `Squad Velocity: ${velocity} | Avg Suitability: ${avgSuitability}%`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `squadforge-${demand.projectCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (squadConfirmed) {
    return (
      <div className="min-h-full flex items-center justify-center p-8">
        <div className="text-center max-w-md" role="status" aria-live="polite">
          <div className="w-16 h-16 rounded-full bg-green-bg flex items-center justify-center mx-auto mb-4" aria-hidden="true">
            <span className="text-3xl">✓</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-navy mb-2">Squad Finalized!</h2>
          <p className="text-sm text-navy/60 mb-2">
            <span className="font-mono font-semibold text-navy">{demand.projectCode}</span> squad has been confirmed.
          </p>
          <p className="text-sm text-navy/60 mb-6">
            {squadMembers.length} members · {avgSuitability}% average suitability · velocity {velocity}
          </p>
          <div className="flex flex-wrap gap-2 justify-center" role="list" aria-label="Finalized squad members">
            {squadMembers.map((m) => (
              <div
                key={m.candidate.id}
                role="listitem"
                className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-3 py-1.5"
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                  style={{ backgroundColor: m.candidate.avatarColor }}
                  aria-hidden="true"
                >
                  {m.candidate.avatarInitials}
                </div>
                <span className="text-xs font-medium text-navy">{m.candidate.fullName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (squadMembers.length === 0) {
    return (
      <div className="min-h-full flex items-center justify-center p-8">
        <div className="text-center">
          <p className="text-navy font-semibold mb-2">No squad members selected.</p>
          <p className="text-sm text-navy/50 mb-4">Return to Resource Queue to assign candidates.</p>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 bg-navy text-white text-sm rounded-input hover:bg-navy-container transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/40"
          >
            Back to Queue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Squad Summary</h1>
        <p className="text-sm text-navy/60 mt-1">Review and confirm your proposed delivery squad.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Project info */}
          <section aria-label="Project information" className="bg-white border border-gray-200 rounded-card p-5">
            <h2 className="font-display text-sm font-bold text-navy mb-4">Project Information</h2>
            <dl className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-0.5">Project Code</dt>
                <dd className="font-mono font-semibold text-navy">{demand.projectCode}</dd>
              </div>
              <div>
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-0.5">Business Domain</dt>
                <dd className="font-medium text-navy">{demand.businessDomain}</dd>
              </div>
              <div>
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-0.5">Urgency</dt>
                <dd>
                  <span className={cn('px-2 py-0.5 text-[10px] font-bold rounded uppercase', URGENCY_COLORS[demand.urgency] ?? '')}>
                    {demand.urgency}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-0.5">Duration</dt>
                <dd className="font-medium text-navy">{demand.durationWeeks} weeks</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-0.5">Squad Intent</dt>
                <dd className="text-navy/70 leading-relaxed">{demand.squadIntent}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-navy/40 font-mono uppercase text-[10px] mb-1">Required Competencies</dt>
                <dd>
                  <div className="flex flex-wrap gap-1.5" role="list">
                    {demand.requiredSkills.map((s) => (
                      <span key={s} role="listitem" className="px-2 py-0.5 text-[10px] bg-green-bg text-green-squad rounded-full border border-green-squad/20 font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </dd>
              </div>
            </dl>
          </section>

          {/* Members table */}
          <section aria-label="Squad members">
            <div className="bg-white border border-gray-200 rounded-card overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="font-display text-sm font-bold text-navy">
                  Squad Members ({squadMembers.length})
                </h2>
              </div>
              <ul className="divide-y divide-gray-100" role="list">
                {squadMembers.map((m) => (
                  <li key={m.candidate.id} className="flex items-center gap-3 px-5 py-3.5">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ backgroundColor: m.candidate.avatarColor }}
                      aria-hidden="true"
                    >
                      {m.candidate.avatarInitials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-navy">{m.candidate.fullName}</p>
                      <p className="text-xs text-navy/50">{m.candidate.primaryRole}</p>
                    </div>
                    <div className="text-right hidden sm:block">
                      <p className={cn('text-sm font-bold', m.breakdown.sTotal >= 80 ? 'text-green-squad' : 'text-navy')}>
                        {m.breakdown.sTotal}%
                      </p>
                      <p className={cn('text-[10px] font-medium', AVAIL_COLORS[m.availabilityLabel])}>
                        {m.availabilityLabel}
                      </p>
                    </div>
                    <div className="hidden md:flex gap-1 text-[10px] font-mono text-navy/50" aria-label="Score components">
                      <span className="bg-navy-tint px-1.5 py-0.5 rounded">S:{Math.round((m.breakdown.sSkill / 100) * 50)}</span>
                      <span className="bg-navy-tint px-1.5 py-0.5 rounded">A:{Math.round((m.breakdown.sAvail / 100) * 30)}</span>
                      <span className="bg-navy-tint px-1.5 py-0.5 rounded">R:{Math.round((m.breakdown.sRole / 100) * 20)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(m.candidate.id)}
                      aria-label={`Remove ${m.candidate.fullName} from squad`}
                      className="text-navy/30 hover:text-error transition-colors flex-shrink-0 p-1 focus:outline-none focus:ring-2 focus:ring-error/30 rounded"
                    >
                      <TrashIcon />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Action bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-medium border border-gray-200 text-navy/70 rounded-input
                hover:border-navy hover:text-navy transition-colors focus:outline-none focus:ring-2 focus:ring-navy/30"
            >
              ← Back
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-gray-200 text-navy/70 rounded-input
                hover:border-navy hover:text-navy transition-colors focus:outline-none focus:ring-2 focus:ring-navy/30"
            >
              <ArrowDownTrayIcon />
              Export Summary
            </button>
            <div className="flex-1" aria-hidden="true" />
            <button
              type="button"
              onClick={handleConfirmFinalize}
              className="flex items-center gap-2 px-6 py-2 bg-green-squad text-white text-sm font-semibold rounded-input
                hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/50"
            >
              <CheckIcon />
              Confirm Finalize
            </button>
          </div>
        </div>

        {/* Stats sidebar */}
        <aside className="space-y-4" aria-label="Squad statistics">
          <div className="bg-white border border-gray-200 rounded-card p-5">
            <h2 className="font-display text-sm font-bold text-navy mb-4">Squad Stats</h2>
            <div className="space-y-4">
              <div className="text-center p-4 bg-navy-tint rounded-card">
                <p className="text-[10px] font-mono text-navy/40 uppercase">Velocity Score</p>
                <p className="text-4xl font-display font-bold text-navy mt-1">{velocity}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-green-bg rounded-card">
                  <p className="text-[10px] font-mono text-green-squad/60 uppercase">Avg Suitability</p>
                  <p className="text-xl font-display font-bold text-green-squad">{avgSuitability}%</p>
                </div>
                <div className="p-3 bg-navy-tint rounded-card">
                  <p className="text-[10px] font-mono text-navy/40 uppercase">Seats Filled</p>
                  <p className="text-xl font-display font-bold text-navy">{squadMembers.length}/5</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-card p-5">
            <h2 className="font-display text-sm font-bold text-navy mb-3">Role Coverage</h2>
            <dl className="space-y-2">
              {Array.from(new Set(squadMembers.map((m) => m.candidate.primaryRole))).map((role) => {
                const count = squadMembers.filter((m) => m.candidate.primaryRole === role).length;
                return (
                  <div key={role} className="flex items-center justify-between text-xs">
                    <dt className="text-navy/60">{role}</dt>
                    <dd className="font-mono font-semibold text-navy">{count}x</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
