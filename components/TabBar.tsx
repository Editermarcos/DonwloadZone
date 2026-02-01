import React from 'react';
import { Home, Gamepad2, Search, User } from 'lucide-react';
import { Tab } from '../types';

interface TabBarProps {
  currentTab: Tab;
  onTabChange: (tab: Tab) => void;
  text?: any;
}

export const TabBar: React.FC<TabBarProps> = ({ currentTab, onTabChange, text }) => {
  const getTabClass = (tab: Tab) => 
    `flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ${
      currentTab === tab 
        ? 'bg-primary text-void shadow-lg' 
        : 'text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/5'
    }`;

  return (
    <div className="fixed bottom-6 left-0 right-0 z-40 flex justify-center pointer-events-none">
      <div className="glass-panel px-3 py-2 rounded-2xl flex items-center space-x-6 pointer-events-auto shadow-2xl bg-card/95 border border-border">
        <button onClick={() => onTabChange('today')} className={getTabClass('today')} aria-label={text?.tab_today || 'Today'}>
          <Home size={20} strokeWidth={currentTab === 'today' ? 3 : 2} />
        </button>
        <button onClick={() => onTabChange('games')} className={getTabClass('games')} aria-label={text?.tab_games || 'Games'}>
          <Gamepad2 size={20} strokeWidth={currentTab === 'games' ? 3 : 2} />
        </button>
        <button onClick={() => onTabChange('search')} className={getTabClass('search')} aria-label={text?.tab_search || 'Search'}>
          <Search size={20} strokeWidth={currentTab === 'search' ? 3 : 2} />
        </button>
        <button onClick={() => onTabChange('profile')} className={getTabClass('profile')} aria-label={text?.tab_profile || 'Profile'}>
          <User size={20} strokeWidth={currentTab === 'profile' ? 3 : 2} />
        </button>
      </div>
    </div>
  );
};