import React from 'react';
import { Link } from 'react-router-dom';

const TopAppBar = ({ title, subtitle, showBackButton = false, onBackPrimary, rightAction }) => {
  return (
    <header className="bg-transparent backdrop-blur-xl absolute full-width top-0 z-50 flex justify-between items-center w-full px-8 py-6">
      {showBackButton ? (
        <button 
          onClick={onBackPrimary ? onBackPrimary : () => window.history.back()}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-highest/50 backdrop-blur-md transition-all hover:bg-surface-container-highest active:scale-95 border border-white/5 shadow-lg"
        >
          <span className="material-symbols-outlined text-on-surface">arrow_back</span>
        </button>
      ) : (
        <div className="flex flex-col">
          {subtitle && <span className="text-on-surface-variant font-body text-xs mb-1">{subtitle}</span>}
          <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface">{title}</h1>
        </div>
      )}

      {rightAction ? (
        rightAction
      ) : (
        <Link to="/settingSection" className="w-10 h-10 rounded-full bg-surface-container-highest/50 flex items-center justify-center text-primary hover:bg-surface-container-highest hover:text-primary-dim transition-all active:scale-95 duration-200 border border-white/5">
          <span className="material-symbols-outlined text-xl">settings</span>
        </Link>
      )}
    </header>
  );
};

export default TopAppBar;
