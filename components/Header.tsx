
import React from 'react';
import { GameState, Difficulty } from '../types';
import { Moon, Sun, Languages, Settings2, RefreshCcw } from 'lucide-react';

interface HeaderProps {
  state: GameState;
  toggleTheme: () => void;
  onDifficultyChange: (d: Difficulty) => void;
  onLangChange: (lang: 'ar' | 'en') => void;
  onRefresh: () => void;
  t: (key: string) => string;
}

const Header: React.FC<HeaderProps> = ({ state, toggleTheme, onDifficultyChange, onLangChange, onRefresh, t }) => {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md px-4 md:px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Settings2 size={24} />
          </div>
          <h1 className="text-xl md:text-2xl font-bold hidden sm:block">
            {state.language === 'ar' ? 'كلمات متقاطعة ذكية' : 'Smart Crossword'}
          </h1>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => onDifficultyChange(d)}
                className={`px-3 py-1 text-sm rounded-md transition-all ${
                  state.difficulty === d 
                    ? 'bg-white dark:bg-slate-700 shadow-sm text-emerald-600 dark:text-emerald-400 font-bold' 
                    : 'opacity-50 hover:opacity-100'
                }`}
              >
                {t(d)}
              </button>
            ))}
          </div>

          <button
            onClick={onRefresh}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors group"
            title={t('update')}
          >
            <RefreshCcw size={20} className="group-active:rotate-180 transition-transform duration-500" />
          </button>

          <div className="h-8 w-[1px] bg-slate-200 dark:bg-slate-800 hidden md:block"></div>

          <button
            onClick={() => onLangChange(state.language === 'ar' ? 'en' : 'ar')}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2"
          >
            <Languages size={20} />
            <span className="text-xs font-bold uppercase">{state.language === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            {state.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="flex items-center gap-3 ml-2 rtl:ml-0 rtl:mr-2">
            <div className="text-center px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-100 dark:border-emerald-800/50">
               <span className="text-[10px] uppercase opacity-50 block leading-none">{t('time')}</span>
               <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {Math.floor(state.timer / 60)}:{(state.timer % 60).toString().padStart(2, '0')}
               </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
