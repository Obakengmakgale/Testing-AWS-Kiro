import React, { useState } from 'react';

import { cn } from '../lib/cn';
import type { NavItem } from '../types';

import {
  Bars3Icon,
  BellIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  HomeIcon,
  LifebuoyIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  UsersIcon,
  XMarkIcon,
} from './icons';

interface AppShellProps {
  activeNav: NavItem;
  onNavChange: (nav: NavItem) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  children: React.ReactNode;
}

interface NavItemConfig {
  id: NavItem;
  label: string;
  icon: React.ReactElement;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'demand', label: 'Demand Center', icon: <HomeIcon /> },
  { id: 'queue', label: 'Resource Queue', icon: <UsersIcon /> },
  { id: 'teamconfig', label: 'Team Config', icon: <Cog6ToothIcon /> },
  { id: 'analytics', label: 'Analytics', icon: <ChartBarIcon /> },
  { id: 'support', label: 'Support', icon: <LifebuoyIcon /> },
  { id: 'docs', label: 'Documentation', icon: <DocumentTextIcon /> },
];

export const AppShell = ({
  activeNav,
  onNavChange,
  searchQuery,
  onSearchChange,
  children,
}: AppShellProps): React.ReactElement => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const handleNavClick = (id: NavItem): void => {
    onNavChange(id);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex flex-col w-64 bg-white border-r border-gray-200',
          'transform transition-transform duration-200 ease-in-out',
          'md:relative md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        {/* Branding */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div>
            <p className="font-display font-bold text-lg text-navy leading-tight">SquadForge</p>
            <p className="text-[10px] font-mono text-navy/60 uppercase tracking-wider">
              SF Resource Optimization
            </p>
          </div>
          <button
            className="md:hidden text-navy/60 hover:text-navy focus:outline-none focus:ring-2 focus:ring-green-squad/40 rounded"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <XMarkIcon />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto" aria-label="Sidebar">
          <ul className="space-y-1" role="list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2.5 rounded-input text-sm font-medium',
                      'transition-colors duration-150 text-left',
                      isActive
                        ? 'bg-green-bg text-green-squad font-semibold'
                        : 'text-navy/70 hover:bg-navy-tint hover:text-navy',
                    )}
                  >
                    <span
                      className={cn(
                        'w-4 h-4 flex-shrink-0',
                        isActive ? 'text-green-squad' : 'text-navy/50',
                      )}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User profile */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white text-xs font-bold"
              aria-hidden="true"
            >
              DL
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-navy truncate">Delivery Lead</p>
              <p className="text-[10px] text-navy/50 truncate">delivery.lead@squadforge.io</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="flex-shrink-0 h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3 z-10">
          <button
            className="md:hidden text-navy/60 hover:text-navy focus:outline-none focus:ring-2 focus:ring-green-squad/40 rounded"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Bars3Icon />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-sm relative">
            <span
              className="absolute inset-y-0 left-2.5 flex items-center text-navy/40 pointer-events-none"
              aria-hidden="true"
            >
              <MagnifyingGlassIcon />
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search resources..."
              aria-label="Search resources"
              className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-input
                bg-surface focus:outline-none focus:border-navy focus:ring-1 focus:ring-green-squad/30
                placeholder:text-navy/40"
            />
          </div>

          <div className="flex-1" aria-hidden="true" />

          {/* Live sync badge */}
          <div
            className="hidden sm:flex items-center gap-1.5 bg-green-bg px-2.5 py-1 rounded-full"
            aria-label="Live sync active"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-green-squad animate-pulse" aria-hidden="true" />
            <span className="text-[11px] font-mono text-green-squad font-medium">Live Sync</span>
          </div>

          {/* Icon buttons */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setUserOpen(false); }}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="w-8 h-8 flex items-center justify-center rounded-input text-navy/60
                  hover:bg-navy-tint hover:text-navy transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/40"
              >
                <BellIcon />
              </button>
              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  className="absolute right-0 top-full mt-1 w-64 bg-white border border-gray-200 rounded-card shadow-md z-50 p-4"
                >
                  <p className="text-xs text-navy/50 text-center">No new notifications</p>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => { setUserOpen(!userOpen); setNotifOpen(false); }}
                aria-label="User menu"
                aria-expanded={userOpen}
                className="w-8 h-8 flex items-center justify-center rounded-input text-navy/60
                  hover:bg-navy-tint hover:text-navy transition-colors focus:outline-none focus:ring-2 focus:ring-green-squad/40"
              >
                <UserCircleIcon />
              </button>
              {userOpen && (
                <div
                  role="menu"
                  aria-label="User menu"
                  className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-card shadow-md z-50 py-2"
                >
                  <p className="px-4 py-2 text-xs font-semibold text-navy">Delivery Lead</p>
                  <hr className="border-gray-100 my-1" />
                  <button role="menuitem" className="w-full text-left px-4 py-2 text-xs text-navy/70 hover:bg-navy-tint">Settings</button>
                  <button role="menuitem" className="w-full text-left px-4 py-2 text-xs text-navy/70 hover:bg-navy-tint">Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};
