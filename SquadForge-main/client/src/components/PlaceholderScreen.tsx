import React from 'react';

interface PlaceholderScreenProps {
  title: string;
  description: string;
  icon: string;
}

export const PlaceholderScreen = ({
  title,
  description,
  icon,
}: PlaceholderScreenProps): React.ReactElement => (
  <div className="flex items-center justify-center min-h-full p-12">
    <div className="text-center max-w-sm">
      <div
        className="w-16 h-16 rounded-full bg-navy-tint flex items-center justify-center mx-auto mb-4 text-3xl"
        aria-hidden="true"
      >
        {icon}
      </div>
      <h2 className="font-display text-xl font-bold text-navy mb-2">{title}</h2>
      <p className="text-sm text-navy/50 leading-relaxed">{description}</p>
      <div className="mt-4 inline-flex items-center gap-1.5 bg-navy-tint px-3 py-1.5 rounded-full">
        <span className="w-1.5 h-1.5 rounded-full bg-navy/40" aria-hidden="true" />
        <span className="text-[10px] font-mono text-navy/40">Coming in next iteration</span>
      </div>
    </div>
  </div>
);
