import React from 'react';

import { SquadProvider, useSquad } from './context/SquadContext';

import { AppShell } from './components/AppShell';
import { Analytics } from './components/Analytics';
import { DemandCenter } from './components/DemandCenter';
import { PlaceholderScreen } from './components/PlaceholderScreen';
import { ResourceQueue } from './components/ResourceQueue';
import { SquadSummary } from './components/SquadSummary';
import { TeamConfig } from './components/TeamConfig';

const AppContent = (): React.ReactElement => {
  const { state, dispatch } = useSquad();
  const { activeNav, searchQuery, showSummary } = state;

  const handleNavChange = (nav: typeof activeNav): void => {
    dispatch({ type: 'SET_NAV', payload: nav });
  };

  const handleSearchChange = (q: string): void => {
    dispatch({ type: 'SET_SEARCH', payload: q });
  };

  const renderContent = (): React.ReactElement => {
    if (showSummary && activeNav === 'queue') {
      return (
        <SquadSummary
          onBack={() => dispatch({ type: 'SET_SHOW_SUMMARY', payload: false })}
        />
      );
    }

    switch (activeNav) {
      case 'demand':
        return <DemandCenter />;
      case 'queue':
        return <ResourceQueue />;
      case 'teamconfig':
        return <TeamConfig />;
      case 'analytics':
        return <Analytics />;
      case 'support':
        return (
          <PlaceholderScreen
            title="Support"
            icon="🛟"
            description="Access help articles, raise tickets, and contact the SquadForge support team."
          />
        );
      case 'docs':
        return (
          <PlaceholderScreen
            title="Documentation"
            icon="📖"
            description="Browse API docs, scoring methodology, and onboarding guides for SquadForge."
          />
        );
    }
  };

  return (
    <AppShell
      activeNav={activeNav}
      onNavChange={handleNavChange}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
    >
      {renderContent()}
    </AppShell>
  );
};

export const App = (): React.ReactElement => (
  <SquadProvider>
    <AppContent />
  </SquadProvider>
);
