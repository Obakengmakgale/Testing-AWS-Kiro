import React, { useRef, useEffect, useState } from 'react';

import { useSquad } from '../context/SquadContext';
import { useDemandForm } from '../hooks/useDemandForm';
import { useSquadBuilder } from '../hooks/useSquadBuilder';
import { cn } from '../lib/cn';
import { BUSINESS_DOMAINS, SKILL_SUGGESTIONS } from '../data/mockCandidates';
import type { DemandForm, Role, Urgency } from '../types';

import { PlusIcon, SparklesIcon, XMarkIcon } from './icons';

interface RoleOption {
  value: Role;
  label: string;
}

interface UrgencyOption {
  value: Urgency;
  label: string;
  color: string;
}

const ROLES: RoleOption[] = [
  { value: 'FRONTEND', label: 'Frontend Engineer' },
  { value: 'BACKEND', label: 'Backend Engineer' },
  { value: 'FULLSTACK', label: 'Fullstack Engineer' },
  { value: 'DESIGN', label: 'UX/UI Designer' },
  { value: 'QA', label: 'QA Engineer' },
  { value: 'DATA', label: 'Data Engineer' },
  { value: 'PLATFORM', label: 'Platform Engineer' },
];

const URGENCY_OPTIONS: UrgencyOption[] = [
  { value: 'LOW', label: 'Low', color: 'text-green-squad bg-green-bg' },
  { value: 'MEDIUM', label: 'Medium', color: 'text-navy bg-navy-tint' },
  { value: 'HIGH', label: 'High', color: 'text-gold bg-gold-bg' },
  { value: 'CRITICAL', label: 'Critical', color: 'text-error bg-error-bg' },
];

const INPUT_BASE =
  'w-full px-3 py-2 text-sm border rounded-input bg-surface focus:outline-none focus:border-navy focus:ring-1 focus:ring-green-squad/30';

export const DemandCenter = (): React.ReactElement => {
  const { state } = useSquad();
  const { errors, updateField, validate } = useDemandForm();
  const { handleGenerate } = useSquadBuilder();
  const { demand, loading } = state;

  const [skillInput, setSkillInput] = useState('');
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const skillInputRef = useRef<HTMLInputElement>(null);
  const skillWrapperRef = useRef<HTMLDivElement>(null);

  const handleSkillInputChange = (val: string): void => {
    setSkillInput(val);
    if (val.trim()) {
      const filtered = SKILL_SUGGESTIONS.filter(
        (s) =>
          s.toLowerCase().includes(val.toLowerCase()) &&
          !demand.requiredSkills.includes(s),
      ).slice(0, 6);
      setSkillSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const addSkill = (skill: string): void => {
    const trimmed = skill.trim();
    if (trimmed && !demand.requiredSkills.includes(trimmed)) {
      updateField('requiredSkills', [...demand.requiredSkills, trimmed]);
    }
    setSkillInput('');
    setShowSuggestions(false);
    skillInputRef.current?.focus();
  };

  const removeSkill = (skill: string): void => {
    updateField('requiredSkills', demand.requiredSkills.filter((s) => s !== skill));
  };

  const onGenerateClick = (): void => {
    if (validate()) handleGenerate();
  };

  useEffect(() => {
    const handler = (e: MouseEvent): void => {
      if (!skillWrapperRef.current?.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const activeUrgency = URGENCY_OPTIONS.find((o) => o.value === demand.urgency);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy">Demand Center</h1>
        <p className="text-sm text-navy/60 mt-1">
          Capture your delivery requirements to generate ranked candidate recommendations.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main form */}
        <div className="lg:col-span-2 space-y-5">
          <section
            aria-label="Demand capture form"
            className="bg-white border border-gray-200 rounded-card p-6 space-y-5"
          >
            {/* Squad Intent */}
            <div>
              <label htmlFor="squadIntent" className="block text-xs font-semibold text-navy mb-1.5">
                Squad Intent <span className="text-error" aria-label="required">*</span>
              </label>
              <textarea
                id="squadIntent"
                rows={3}
                value={demand.squadIntent}
                onChange={(e) => updateField('squadIntent', e.target.value)}
                placeholder="e.g. Retail Banking App Refactor — rebuild the mobile lending module..."
                aria-required="true"
                aria-describedby={errors.squadIntent ? 'squadIntent-error' : undefined}
                className={cn(INPUT_BASE, 'resize-none', errors.squadIntent ? 'border-error' : 'border-gray-200 placeholder:text-navy/30')}
              />
              {errors.squadIntent && (
                <p id="squadIntent-error" role="alert" className="text-xs text-error mt-1">{errors.squadIntent}</p>
              )}
            </div>

            {/* Urgency + Project Code */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="urgency" className="block text-xs font-semibold text-navy mb-1.5">
                  Urgency <span className="text-error" aria-label="required">*</span>
                </label>
                <select
                  id="urgency"
                  value={demand.urgency}
                  onChange={(e) => updateField('urgency', e.target.value as Urgency)}
                  aria-required="true"
                  aria-describedby={errors.urgency ? 'urgency-error' : undefined}
                  className={cn(
                    INPUT_BASE,
                    errors.urgency ? 'border-error' : 'border-gray-200',
                    !demand.urgency ? 'text-navy/40' : 'text-navy',
                  )}
                >
                  <option value="">Select urgency</option>
                  {URGENCY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {errors.urgency && (
                  <p id="urgency-error" role="alert" className="text-xs text-error mt-1">{errors.urgency}</p>
                )}
              </div>

              <div>
                <label htmlFor="projectCode" className="block text-xs font-semibold text-navy mb-1.5">
                  Project Code <span className="text-error" aria-label="required">*</span>
                </label>
                <input
                  id="projectCode"
                  type="text"
                  value={demand.projectCode}
                  onChange={(e) => updateField('projectCode', e.target.value)}
                  placeholder="ZAF-2024-081"
                  aria-required="true"
                  aria-describedby={errors.projectCode ? 'projectCode-error' : undefined}
                  className={cn(
                    INPUT_BASE,
                    'font-mono placeholder:font-sans placeholder:text-navy/30',
                    errors.projectCode ? 'border-error' : 'border-gray-200',
                  )}
                />
                {errors.projectCode && (
                  <p id="projectCode-error" role="alert" className="text-xs text-error mt-1">{errors.projectCode}</p>
                )}
              </div>
            </div>

            {/* Business Domain + Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="businessDomain" className="block text-xs font-semibold text-navy mb-1.5">
                  Business Domain <span className="text-error" aria-label="required">*</span>
                </label>
                <select
                  id="businessDomain"
                  value={demand.businessDomain}
                  onChange={(e) => updateField('businessDomain', e.target.value)}
                  aria-required="true"
                  aria-describedby={errors.businessDomain ? 'businessDomain-error' : undefined}
                  className={cn(
                    INPUT_BASE,
                    errors.businessDomain ? 'border-error' : 'border-gray-200',
                    !demand.businessDomain ? 'text-navy/40' : 'text-navy',
                  )}
                >
                  <option value="">Select domain</option>
                  {BUSINESS_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {errors.businessDomain && (
                  <p id="businessDomain-error" role="alert" className="text-xs text-error mt-1">{errors.businessDomain}</p>
                )}
              </div>

              <div>
                <label htmlFor="durationWeeks" className="block text-xs font-semibold text-navy mb-1.5">
                  Expected Duration (weeks) <span className="text-error" aria-label="required">*</span>
                </label>
                <input
                  id="durationWeeks"
                  type="number"
                  min={1}
                  value={demand.durationWeeks}
                  onChange={(e) =>
                    updateField('durationWeeks', e.target.value ? Number(e.target.value) : '')
                  }
                  placeholder="12"
                  aria-required="true"
                  aria-describedby={errors.durationWeeks ? 'durationWeeks-error' : undefined}
                  className={cn(
                    INPUT_BASE,
                    'placeholder:text-navy/30',
                    errors.durationWeeks ? 'border-error' : 'border-gray-200',
                  )}
                />
                {errors.durationWeeks && (
                  <p id="durationWeeks-error" role="alert" className="text-xs text-error mt-1">{errors.durationWeeks}</p>
                )}
              </div>
            </div>

            {/* Required Role */}
            <fieldset>
              <legend className="block text-xs font-semibold text-navy mb-1.5">
                Required Role <span className="text-error" aria-label="required">*</span>
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label="Required role options">
                {ROLES.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => updateField('requiredRole', role.value as Role)}
                    aria-pressed={demand.requiredRole === role.value}
                    className={cn(
                      'px-3 py-2 text-xs font-medium rounded-input border transition-colors text-left',
                      demand.requiredRole === role.value
                        ? 'bg-navy text-white border-navy'
                        : 'bg-surface border-gray-200 text-navy/70 hover:border-navy hover:text-navy',
                    )}
                  >
                    {role.label}
                  </button>
                ))}
              </div>
              {errors.requiredRole && (
                <p role="alert" className="text-xs text-error mt-1">{errors.requiredRole}</p>
              )}
            </fieldset>

            {/* Required Competencies */}
            <div>
              <p className="block text-xs font-semibold text-navy mb-1.5" id="skills-label">
                Required Competencies <span className="text-error" aria-label="required">*</span>
              </p>

              {demand.requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2" role="list" aria-label="Selected skills">
                  {demand.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      role="listitem"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium
                        bg-green-bg text-green-squad rounded-full border border-green-squad/30"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-green-squad/60 hover:text-green-squad ml-0.5 focus:outline-none focus:ring-1 focus:ring-green-squad/40 rounded"
                      >
                        <XMarkIcon />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div ref={skillWrapperRef} className="relative">
                <div
                  className={cn(
                    'flex items-center gap-2 border rounded-input bg-surface px-3 py-2',
                    'focus-within:border-navy focus-within:ring-1 focus-within:ring-green-squad/30',
                    errors.requiredSkills ? 'border-error' : 'border-gray-200',
                  )}
                >
                  <input
                    ref={skillInputRef}
                    type="text"
                    value={skillInput}
                    onChange={(e) => handleSkillInputChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && skillInput.trim()) {
                        e.preventDefault();
                        addSkill(skillInput);
                      }
                    }}
                    placeholder="Type a skill and press Enter..."
                    aria-label="Add required skill"
                    aria-describedby={errors.requiredSkills ? 'skills-error' : 'skills-label'}
                    aria-autocomplete="list"
                    aria-expanded={showSuggestions}
                    className="flex-1 text-sm bg-transparent focus:outline-none placeholder:text-navy/30 text-navy"
                  />
                  <button
                    type="button"
                    onClick={() => skillInput.trim() && addSkill(skillInput)}
                    aria-label="Add skill"
                    className="flex items-center gap-1 text-xs font-medium text-navy/60
                      hover:text-navy transition-colors whitespace-nowrap focus:outline-none focus:ring-1 focus:ring-green-squad/40 rounded"
                  >
                    <PlusIcon /> Add Skill
                  </button>
                </div>

                {showSuggestions && skillSuggestions.length > 0 && (
                  <ul
                    role="listbox"
                    aria-label="Skill suggestions"
                    className="absolute top-full left-0 right-0 z-10 mt-1 bg-white border border-gray-200
                      rounded-card shadow-md overflow-hidden"
                  >
                    {skillSuggestions.map((s) => (
                      <li key={s} role="option" aria-selected={false}>
                        <button
                          type="button"
                          onMouseDown={() => addSkill(s)}
                          className="w-full text-left px-3 py-2 text-sm text-navy hover:bg-navy-tint transition-colors"
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {errors.requiredSkills && (
                <p id="skills-error" role="alert" className="text-xs text-error mt-1">{errors.requiredSkills}</p>
              )}
            </div>
          </section>

          {/* Generate button */}
          <button
            type="button"
            onClick={onGenerateClick}
            disabled={loading}
            aria-busy={loading}
            className="w-full flex items-center justify-center gap-2 bg-navy text-white
              font-semibold text-sm py-3 px-6 rounded-card
              hover:bg-navy-container transition-colors duration-150
              focus:outline-none focus:ring-2 focus:ring-green-squad/50
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span
                  className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                  aria-hidden="true"
                />
                Generating recommendations...
              </>
            ) : (
              <>
                <span aria-hidden="true"><SparklesIcon /></span>
                Generate Recommendations
              </>
            )}
          </button>
        </div>

        {/* Right sidebar */}
        <aside className="space-y-4" aria-label="Scoring information">
          {/* Scoring weights */}
          <div className="bg-white border border-gray-200 rounded-card p-5">
            <h2 className="font-display text-sm font-bold text-navy mb-3">Weighted Suitability Logic</h2>
            <div className="space-y-3">
              {[
                { label: 'Skills Match', pct: 50, color: 'bg-navy' },
                { label: 'Availability', pct: 30, color: 'bg-navy-container' },
                { label: 'Role Fit', pct: 20, color: 'bg-green-squad' },
              ].map((w) => (
                <div key={w.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-navy/70 font-medium">{w.label}</span>
                    <span className="font-mono font-semibold text-navy">{w.pct}%</span>
                  </div>
                  <div
                    className="h-1.5 bg-gray-100 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-valuenow={w.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${w.label} weight: ${w.pct}%`}
                  >
                    <div className={cn('h-full rounded-full', w.color)} style={{ width: `${w.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-navy/40 mt-3 leading-relaxed font-mono">
              S_Total = (0.50 × S_Skill) + (0.30 × S_Avail) + (0.20 × S_Role)
            </p>
          </div>

          {/* Workspace status */}
          <div className="bg-navy-tint border border-navy/10 rounded-card p-5">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-sm font-bold text-navy">Workspace Status</h2>
              <span className="flex items-center gap-1 text-[10px] font-mono text-green-squad" aria-label="Live sync active">
                <span className="w-1.5 h-1.5 rounded-full bg-green-squad animate-pulse" aria-hidden="true" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-navy/60 leading-relaxed">
              Demand parameters are locked to Financial Cluster A guidelines.
              Mock candidate pool: <span className="font-semibold text-navy">10 engineers</span>.
            </p>
          </div>

          {/* Active demand summary */}
          {(demand.squadIntent || demand.projectCode) && (
            <div className="bg-white border border-gray-200 rounded-card p-5">
              <h2 className="font-display text-sm font-bold text-navy mb-3">Current Demand</h2>
              <dl className="space-y-2 text-xs">
                {demand.projectCode && (
                  <div className="flex gap-2">
                    <dt className="text-navy/50 w-20 flex-shrink-0">Code</dt>
                    <dd className="font-mono font-medium text-navy">{demand.projectCode}</dd>
                  </div>
                )}
                {demand.urgency && activeUrgency && (
                  <div className="flex gap-2">
                    <dt className="text-navy/50 w-20 flex-shrink-0">Urgency</dt>
                    <dd>
                      <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-semibold', activeUrgency.color)}>
                        {demand.urgency}
                      </span>
                    </dd>
                  </div>
                )}
                {demand.requiredRole && (
                  <div className="flex gap-2">
                    <dt className="text-navy/50 w-20 flex-shrink-0">Role</dt>
                    <dd className="font-medium text-navy">{demand.requiredRole}</dd>
                  </div>
                )}
                {demand.requiredSkills.length > 0 && (
                  <div className="flex gap-2">
                    <dt className="text-navy/50 w-20 flex-shrink-0">Skills</dt>
                    <dd className="text-navy/70">{demand.requiredSkills.join(', ')}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// Re-export types consumed by the hook
export type { DemandForm };
