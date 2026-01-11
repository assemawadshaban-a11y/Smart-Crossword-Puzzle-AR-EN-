
import React from 'react';
import { PuzzleData, CellSelection, WordPlacement } from '../types';

interface ClueListProps {
  puzzle: PuzzleData;
  selection: CellSelection | null;
  setSelection: (s: CellSelection) => void;
  t: (key: string) => string;
}

const ClueList: React.FC<ClueListProps> = ({ puzzle, selection, setSelection, t }) => {
  const acrossClues = puzzle.words.filter(w => w.direction === 'across');
  const downClues = puzzle.words.filter(w => w.direction === 'down');

  const isSelectedClue = (word: WordPlacement) => {
    if (!selection) return false;
    const { x, y, direction } = selection;
    if (direction !== word.direction) return false;
    
    if (word.direction === 'across') {
      return y === word.y && x >= word.x && x < word.x + word.word.length;
    } else {
      return x === word.x && y >= word.y && y < word.y + word.word.length;
    }
  };

  const handleClueClick = (word: WordPlacement) => {
    setSelection({ x: word.x, y: word.y, direction: word.direction });
  };

  const Section = ({ title, clues }: { title: string, clues: WordPlacement[] }) => (
    <div className="flex-1 min-w-[200px]">
      <h3 className="text-lg font-bold mb-3 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span>{title}</span>
        <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded opacity-50">{clues.length}</span>
      </h3>
      <div className="space-y-1 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {clues.map((clue) => (
          <div
            key={`${clue.direction}-${clue.id}`}
            onClick={() => handleClueClick(clue)}
            className={`
              p-3 rounded-lg cursor-pointer transition-all border-l-4 
              ${isSelectedClue(clue) 
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500 shadow-sm' 
                : 'hover:bg-slate-50 dark:hover:bg-slate-900 border-transparent'}
            `}
          >
            <div className="flex items-start gap-3">
              <span className={`font-bold shrink-0 ${isSelectedClue(clue) ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-40'}`}>
                {clue.number}
              </span>
              <p className="text-sm leading-relaxed">{clue.clue}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row lg:flex-col gap-8 bg-white dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 h-full">
      <Section title={t('across')} clues={acrossClues} />
      <Section title={t('down')} clues={downClues} />
    </div>
  );
};

export default ClueList;
