
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { generateCrossword } from './geminiService';
import { GameState, Difficulty, PuzzleData, CellSelection, PuzzlePool } from './types';
import { PRE_LOADED_PUZZLES } from './staticPuzzles';
import Header from './components/Header';
import Grid from './components/Grid';
import ClueList from './components/ClueList';
import Modal from './components/Modal';
import Onboarding from './components/Onboarding';
import { Loader2, RefreshCw, Trophy, Lightbulb } from 'lucide-react';

const INITIAL_STATE: GameState = {
  currentPuzzle: null,
  userGrid: [],
  isComplete: false,
  score: 0,
  timer: 0,
  hintsUsed: 0,
  difficulty: 'easy',
  language: 'ar',
  theme: 'dark',
  loading: false,
  pool: PRE_LOADED_PUZZLES
};

export default function App() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const [selection, setSelection] = useState<CellSelection | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Load pool from storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('puzzle_pool');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setState(prev => ({ ...prev, pool: parsed }));
      } catch(e) {
        console.error("Failed to load pool", e);
      }
    }
  }, []);

  const startNewGame = useCallback((difficulty: Difficulty, lang: 'ar' | 'en') => {
    const pool = state.pool[difficulty];
    const randomIndex = Math.floor(Math.random() * pool.length);
    const puzzle = pool[randomIndex];
    
    const grid = Array(puzzle.gridSize).fill(null).map(() => Array(puzzle.gridSize).fill(''));
    
    setState(prev => ({
      ...prev,
      difficulty,
      language: lang,
      currentPuzzle: puzzle,
      userGrid: grid,
      isComplete: false,
      timer: 0,
      score: 0,
      hintsUsed: 0,
      loading: false
    }));
    setSelection(null);
    setError(null);
  }, [state.pool]);

  const refreshPuzzles = async () => {
    setState(prev => ({ ...prev, loading: true }));
    setError(null);
    try {
      // Generate one fresh puzzle for the current difficulty to replace a random one in the pool
      const newPuzzle = await generateCrossword(state.difficulty, state.language);
      const newPool = { ...state.pool };
      const randomIndex = Math.floor(Math.random() * 10);
      newPool[state.difficulty][randomIndex] = newPuzzle;
      
      localStorage.setItem('puzzle_pool', JSON.stringify(newPool));
      setState(prev => ({ ...prev, pool: newPool, currentPuzzle: newPuzzle, loading: false }));
      
      const grid = Array(newPuzzle.gridSize).fill(null).map(() => Array(newPuzzle.gridSize).fill(''));
      setState(prev => ({ ...prev, userGrid: grid, isComplete: false, timer: 0 }));
    } catch (err) {
      console.error(err);
      setError(state.language === 'ar' ? "فشل التحديث من الخادم الذكي." : "Failed to update from AI server.");
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    if (state.currentPuzzle && !state.isComplete && !state.loading) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        setState(prev => ({ ...prev, timer: prev.timer + 1 }));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state.currentPuzzle, state.isComplete, state.loading]);

  const toggleTheme = () => {
    setState(prev => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const handleLangSwitch = (lang: 'ar' | 'en') => {
    startNewGame(state.difficulty, lang);
  };

  const updateCell = (x: number, y: number, value: string) => {
    if (state.isComplete) return;
    const newUserGrid = state.userGrid.map((row, ry) => 
      row.map((cell, cx) => (cx === x && ry === y ? value.toUpperCase().slice(-1) : cell))
    );
    setState(prev => ({ ...prev, userGrid: newUserGrid }));
    checkCompletion(newUserGrid);
  };

  const checkCompletion = (grid: string[][]) => {
    if (!state.currentPuzzle) return;
    let complete = true;
    for (const wordObj of state.currentPuzzle.words) {
      for (let i = 0; i < wordObj.word.length; i++) {
        const curX = wordObj.direction === 'across' ? wordObj.x + i : wordObj.x;
        const curY = wordObj.direction === 'down' ? wordObj.y + i : wordObj.y;
        if (grid[curY][curX].toLowerCase() !== wordObj.word[i].toLowerCase()) {
          complete = false;
          break;
        }
      }
      if (!complete) break;
    }

    if (complete) {
      const timeBonus = Math.max(0, 1000 - state.timer);
      const hintPenalty = state.hintsUsed * 50;
      const finalScore = 500 + timeBonus - hintPenalty + 10;
      setState(prev => ({ ...prev, isComplete: true, score: Math.max(0, finalScore) }));
    }
  };

  const useHint = (type: 'letter' | 'word') => {
    if (!selection || !state.currentPuzzle) return;
    const wordAtSelection = state.currentPuzzle.words.find(w => {
      const index = selection.direction === 'across' ? selection.x - w.x : selection.y - w.y;
      return w.direction === selection.direction && 
             index >= 0 && index < w.word.length &&
             (selection.direction === 'across' ? w.y === selection.y : w.x === selection.x);
    });
    if (!wordAtSelection) return;
    const newUserGrid = state.userGrid.map(row => [...row]);
    if (type === 'letter') {
      const idx = selection.direction === 'across' ? selection.x - wordAtSelection.x : selection.y - wordAtSelection.y;
      newUserGrid[selection.y][selection.x] = wordAtSelection.word[idx].toUpperCase();
      setState(prev => ({ ...prev, userGrid: newUserGrid, hintsUsed: prev.hintsUsed + 1 }));
    } else {
      for (let i = 0; i < wordAtSelection.word.length; i++) {
        const cx = wordAtSelection.direction === 'across' ? wordAtSelection.x + i : wordAtSelection.x;
        const cy = wordAtSelection.direction === 'down' ? wordAtSelection.y + i : wordAtSelection.y;
        newUserGrid[cy][cx] = wordAtSelection.word[i].toUpperCase();
      }
      setState(prev => ({ ...prev, userGrid: newUserGrid, hintsUsed: prev.hintsUsed + 5 }));
    }
    checkCompletion(newUserGrid);
  };

  useEffect(() => {
    if (!state.currentPuzzle && !state.loading && !showOnboarding) {
      startNewGame('easy', 'ar');
    }
  }, [showOnboarding, startNewGame, state.currentPuzzle, state.loading]);

  const t = (key: string) => {
    const translations: any = {
      ar: {
        score: 'النقاط', time: 'الوقت', hints: 'تلميحات', across: 'أفقي', down: 'عمودي',
        loading: 'جاري تحديث اللغز من الذكاء الاصطناعي...', congrats: 'تهانينا!', finished: 'لقد أكملت اللغز بنجاح!',
        playAgain: 'العب مرة أخرى', difficulty: 'الصعوبة', hintBtn: 'تلميحة', revealWord: 'كشف الكلمة',
        easy: 'سهل', medium: 'متوسط', hard: 'صعب', update: 'تحديث اللعبة',
        discoverMore: 'اكتشف المزيد من الأدوات الذكية على anows.com', error: 'حدث خطأ ما'
      },
      en: {
        score: 'Score', time: 'Time', hints: 'Hints', across: 'Across', down: 'Down',
        loading: 'Updating puzzle from AI...', congrats: 'Congratulations!', finished: 'You have completed the puzzle!',
        playAgain: 'Play Again', difficulty: 'Difficulty', hintBtn: 'Reveal Letter', revealWord: 'Reveal Word',
        easy: 'Easy', medium: 'Medium', hard: 'Hard', update: 'Update Game',
        discoverMore: 'Discover more AI tools at anows.com', error: 'Something went wrong'
      }
    };
    return translations[state.language][key] || key;
  };

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-slate-950 transition-colors">
      <div className={`flex flex-col flex-1 ${state.language === 'ar' ? 'font-ar' : 'font-en'} text-slate-900 dark:text-slate-100`} dir={state.language === 'ar' ? 'rtl' : 'ltr'}>
        <Header 
          state={state} 
          toggleTheme={toggleTheme} 
          onDifficultyChange={(d) => startNewGame(d, state.language)}
          onLangChange={handleLangSwitch}
          onRefresh={refreshPuzzles}
          t={t}
        />
        <main className="flex-1 overflow-auto p-4 md:p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
          {state.loading ? (
            <div className="lg:col-span-12 flex flex-col items-center justify-center min-h-[50vh]">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
              <p className="text-xl font-medium animate-pulse">{t('loading')}</p>
            </div>
          ) : error ? (
            <div className="lg:col-span-12 flex flex-col items-center justify-center min-h-[50vh]">
              <p className="text-red-500 text-lg mb-4">{error}</p>
              <button onClick={() => startNewGame(state.difficulty, state.language)} className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-all">
                <RefreshCw size={20} />
                {t('playAgain')}
              </button>
            </div>
          ) : state.currentPuzzle && (
            <>
              <div className="lg:col-span-7 flex flex-col items-center gap-6">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 md:p-8 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 w-full overflow-hidden flex justify-center">
                  <Grid puzzle={state.currentPuzzle} userGrid={state.userGrid} selection={selection} setSelection={setSelection} updateCell={updateCell} language={state.language} />
                </div>
                <div className="flex flex-wrap gap-4 justify-center w-full">
                  <button onClick={() => useHint('letter')} disabled={!selection || state.isComplete} className="flex items-center gap-2 px-4 py-2 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-lg hover:bg-amber-200 dark:hover:bg-amber-900/50 disabled:opacity-50 transition-all">
                    <Lightbulb size={18} />
                    {t('hintBtn')}
                  </button>
                  <button onClick={() => useHint('word')} disabled={!selection || state.isComplete} className="flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-900/50 disabled:opacity-50 transition-all">
                    <Trophy size={18} />
                    {t('revealWord')}
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 flex flex-col gap-4">
                <ClueList puzzle={state.currentPuzzle} selection={selection} setSelection={setSelection} t={t} />
              </div>
            </>
          )}
        </main>
        <footer className="p-4 border-t border-slate-200 dark:border-slate-800 text-center text-sm opacity-70">
          <p>© {new Date().getFullYear()} Smart Crossword. {t('discoverMore')}</p>
        </footer>
        {state.isComplete && (
          <Modal onClose={() => {}}>
            <div className="text-center p-6">
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trophy className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-3xl font-bold mb-2">{t('congrats')}</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">{t('finished')}</p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="text-xs uppercase opacity-50 mb-1">{t('score')}</div>
                  <div className="text-2xl font-bold">{state.score}</div>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="text-xs uppercase opacity-50 mb-1">{t('time')}</div>
                  <div className="text-2xl font-bold">{Math.floor(state.timer / 60)}:{(state.timer % 60).toString().padStart(2, '0')}</div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={() => startNewGame(state.difficulty, state.language)} className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all">
                  {t('playAgain')}
                </button>
                <a href="https://anows.com" target="_blank" rel="noopener noreferrer" className="w-full py-4 text-emerald-600 hover:text-emerald-500 font-medium">anows.com</a>
              </div>
            </div>
          </Modal>
        )}
        {showOnboarding && <Onboarding language={state.language} onStart={() => setShowOnboarding(false)} />}
      </div>
    </div>
  );
}
