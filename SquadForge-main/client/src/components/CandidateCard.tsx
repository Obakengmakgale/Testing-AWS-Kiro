import React, { useState } from 'react';

import { cn } from '../lib/cn';
import type { AvailabilityLabel, RankedCandidate } from '../types';

import { ChevronDownIcon, ChevronUpIcon } from './icons';

interface CandidateCardProps {
  ranked: RankedCandidate;
  rank: number;
  isAssigned: boolean;
  onAssign: (id: string) => void;
}

interface AvailabilityBadgeProps {
  label: AvailabilityLabel;
}

const AVAIL_BADGE_STYLES: Record<AvailabilityLabel, string> = {
  'Available Now': 'bg-green-bg text-green-squad border-green-squad/30',
  'Next Mon': 'bg-gold-bg text-gold border-gold/30',
  '2 Week Notice': 'bg-gold-bg text-gold border-gold/30',
  Limited: 'bg-error-bg text-error border-error/30',
};

const AvailabilityBadge = ({ label }: AvailabilityBadgeProps): React.ReactElement => (
  <span
    className={cn(
      'inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full border',
      AVAIL_BADGE_STYLES[label],
    )}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
    {label}
  </span>
);

interface ScoreBarProps {
  value: number;
  max: number;
  color: string;
  label: string;
}

const ScoreBar = ({ value, max, color, label }: ScoreBarProps): React.ReactElement => (
  <div
    className="h-1.5 bg-gray-100 rounded-full overflow-hidden flex-1"
    role="progressbar"
    aria-valuenow={value}
    aria-valuemin={0}
    aria-valuemax={max}
    aria-label={label}
  >
    <div
      className={cn('h-full rounded-full transition-all duration-500', color)}
      style={{ width: `${(value / max) * 100}%` }}
    />
  </div>
);

export const CandidateCard = ({
  ranked,
  rank,
  isAssigned,
  onAssign,
}: CandidateCardProps): React.ReactElement => {
  const [expanded, setExpanded] = useState(false);
  const { candidate, breakdown, availabilityLabel, reason, skillsMatched, skillsMissing } = ranked;

  const skillScore = Math.round((breakdown.sSkill / 100) * 50);
  const availScore = Math.round((breakdown.sAvail / 100) * 30);
  const roleScore = Math.round((breakdown.sRole / 100) * 20);

  const scoreColor = cn(
    breakdown.sTotal >= 80 && 'text-green-squad',
    breakdown.sTotal >= 60 && breakdown.sTotal < 80 && 'text-navy',
    breakdown.sTotal < 60 && 'text-gold',
  );

  return (
    <article
      className={cn(
        'bg-white border rounded-card overflow-hidden transition-all duration-150',
        isAssigned
          ? 'border-green-squad/50 ring-1 ring-green-squad/20'
          : 'border-gray-200 hover:border-navy/30 hover:shadow-sm',
      )}
      aria-label={`${candidate.fullName} — ${breakdown.sTotal}% suitability`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Avatar — dynamic background color is an exception per Rule 3 */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ backgroundColor: candidate.avatarColor }}
            aria-hidden="true"
          >
            {candidate.avatarInitials}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display font-semibold text-navy text-sm truncate">{candidate.fullName}</p>
                <p className="text-xs text-navy/50 truncate">{candidate.primaryRole}</p>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="text-[10px] text-navy/40 uppercase tracking-wide font-mono">Suitability</p>
                <p className={cn('text-xl font-display font-bold leading-tight', scoreColor)}>
                  {breakdown.sTotal}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-1.5">
              <AvailabilityBadge label={availabilityLabel} />
              <span className="text-[10px] font-mono text-navy/40" aria-label={`Ranked number ${rank}`}>
                #{rank} ranked
              </span>
            </div>
          </div>
        </div>

        {/* Score preview rows */}
        <div className="mt-4 space-y-2" aria-label="Score breakdown preview">
          {[
            { label: 'Skills Match', value: skillScore, max: 50, color: 'bg-navy' },
            { label: 'Availability', value: availScore, max: 30, color: 'bg-navy-container' },
            { label: 'Role Fit', value: roleScore, max: 20, color: 'bg-green-squad' },
          ].map((row) => (
            <div key={row.label} className="flex items-center gap-2">
              <span className="text-[10px] text-navy/50 w-24 flex-shrink-0">{row.label}</span>
              <ScoreBar value={row.value} max={row.max} color={row.color} label={`${row.label}: ${row.value} of ${row.max}`} />
              <span className="text-[10px] font-mono font-semibold text-navy w-10 text-right flex-shrink-0">
                {row.value}/{row.max}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-controls={`breakdown-${candidate.id}`}
            className="flex items-center gap-1 text-xs text-navy/60 hover:text-navy transition-colors
              focus:outline-none focus:ring-2 focus:ring-green-squad/30 rounded"
          >
            <span aria-hidden="true">{expanded ? <ChevronUpIcon /> : <ChevronDownIcon />}</span>
            {expanded ? 'Collapse' : 'Expand'} Breakdown
          </button>

          <button
            onClick={() => onAssign(candidate.id)}
            disabled={isAssigned}
            aria-label={isAssigned ? `${candidate.fullName} already assigned` : `Assign ${candidate.fullName} to squad`}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-input',
              'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1',
              isAssigned
                ? 'bg-green-bg text-green-squad border border-green-squad/30 cursor-default focus:ring-green-squad/30'
                : 'bg-navy text-white hover:bg-navy-container focus:ring-navy/40',
            )}
          >
            {isAssigned ? '✓ Assigned' : 'Assign to Squad'}
          </button>
        </div>
      </div>

      {/* Expanded breakdown */}
      {expanded && (
        <div
          id={`breakdown-${candidate.id}`}
          className="border-t border-gray-100 bg-surface px-4 py-4 space-y-4"
          aria-live="polite"
        >
          <div>
            <p className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-2">Score Calculation</p>
            <div className="space-y-2.5">
              {[
                { label: 'Skills Match', value: breakdown.sSkill, contribution: skillScore, max: 50, color: 'bg-navy' },
                { label: 'Availability', value: breakdown.sAvail, contribution: availScore, max: 30, color: 'bg-navy-container' },
                { label: 'Role Fit', value: breakdown.sRole, contribution: roleScore, max: 20, color: 'bg-green-squad' },
              ].map((row) => (
                <div key={row.label} className="flex items-center gap-3">
                  <span className="text-xs text-navy/60 w-24 flex-shrink-0">{row.label}</span>
                  <div className="flex-1">
                    <ScoreBar
                      value={row.contribution}
                      max={row.max}
                      color={row.color}
                      label={`${row.label}: ${row.value}% (${row.contribution}/${row.max})`}
                    />
                  </div>
                  <span className="text-xs font-mono text-navy font-semibold w-20 text-right flex-shrink-0">
                    {row.value}% ({row.contribution}/{row.max})
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
              <span className="text-[10px] font-mono text-navy/40">Total = Skills + Availability + Role</span>
              <span className="font-display font-bold text-navy">{breakdown.sTotal}%</span>
            </div>
          </div>

          {skillsMatched.length > 0 && (
            <div>
              <p className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-1.5">Matched Skills</p>
              <div className="flex flex-wrap gap-1.5" role="list" aria-label="Matched skills">
                {skillsMatched.map((s) => (
                  <span
                    key={s}
                    role="listitem"
                    className="px-2 py-0.5 text-[10px] bg-green-bg text-green-squad rounded-full border border-green-squad/20 font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {skillsMissing.length > 0 && (
            <div>
              <p className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-1.5">Missing Skills</p>
              <div className="flex flex-wrap gap-1.5" role="list" aria-label="Missing skills">
                {skillsMissing.map((s) => (
                  <span
                    key={s}
                    role="listitem"
                    className="px-2 py-0.5 text-[10px] bg-error-bg text-error rounded-full border border-error/20 font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="bg-navy-tint rounded-input p-3">
            <p className="text-[10px] font-mono text-navy/40 uppercase tracking-wider mb-1">Recommendation Reason</p>
            <p className="text-xs text-navy/80 leading-relaxed">{reason}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-navy/40 text-[10px] uppercase font-mono mb-0.5">Location</dt>
              <dd className="text-navy font-medium">{candidate.geographicLocation}</dd>
            </div>
            <div>
              <dt className="text-navy/40 text-[10px] uppercase font-mono mb-0.5">Allocation</dt>
              <dd className="text-navy font-medium">{candidate.currentAllocationPercentage}% committed</dd>
            </div>
          </dl>

          {!isAssigned && (
            <button
              onClick={() => onAssign(candidate.id)}
              className="w-full bg-navy text-white text-xs font-semibold py-2 rounded-input
                hover:bg-navy-container transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/40"
            >
              Assign to Squad
            </button>
          )}
        </div>
      )}
    </article>
  );
};
