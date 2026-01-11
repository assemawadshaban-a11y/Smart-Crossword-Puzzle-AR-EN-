
import React, { useMemo } from 'react';
import { PuzzleData, CellSelection, WordPlacement } from '../types';

interface GridProps {
  puzzle: PuzzleData;
  userGrid: string[][];
  selection: CellSelection | null;
  setSelection: (s: CellSelection) => void;
  updateCell: (x: number, y: number, val: string) => void;
  language: 'ar' | 'en';
}

const Grid: React.FC<GridProps> = ({ puzzle, userGrid, selection, setSelection, updateCell, language }) => {
  const { gridSize, words } = puzzle;

  const isCellActive = (x: number, y: number) => {
    return words.some(w => {
      if (w.direction === 'across') {
        return y === w.y && x >= w.x && x < w.x + w.word.length;
      } else {
        return x === w.x && y >= w.y && y < w.y + w.word.length;
      }
    });
  };

  const getWordNumber = (x: number, y: number) => {
    const word = words.find(w => w.x === x && w.y === y);
    return word?.number;
  };

  const isSelected = (x: number, y: number) => selection?.x === x && selection?.y === y;

  // Compute which words are incorrect
  const wrongWordIds = useMemo(() => {
    const ids = new Set<string>();
    words.forEach(word => {
      let isWordWrong = false;
      for (let i = 0; i < word.word.length; i++) {
        const cx = word.direction === 'across' ? word.x + i : word.x;
        const cy = word.direction === 'down' ? word.y + i : word.y;
        const userChar = userGrid[cy][cx];
        if (userChar !== '' && userChar.toLowerCase() !== word.word[i].toLowerCase()) {
          isWordWrong = true;
          break;
        }
      }
      if (isWordWrong) ids.add(word.id);
    });
    return ids;
  }, [words, userGrid]);

  const isInWrongWord = (x: number, y: number) => {
    return words.some(word => {
      if (!wrongWordIds.has(word.id)) return false;
      if (word.direction === 'across') {
        return y === word.y && x >= word.x && x < word.x + word.word.length;
      } else {
        return x === word.x && y >= word.y && y < word.y + word.word.length;
      }
    });
  };

  const isInSelectedWord = (x: number, y: number) => {
    if (!selection) return false;
    const selectedWord = words.find(w => {
      const idx = selection.direction === 'across' ? selection.x - w.x : selection.y - w.y;
      return w.direction === selection.direction && 
             idx >= 0 && idx < w.word.length &&
             (selection.direction === 'across' ? w.y === selection.y : w.x === selection.x);
    });

    if (!selectedWord) return false;

    if (selectedWord.direction === 'across') {
      return y === selectedWord.y && x >= selectedWord.x && x < selectedWord.x + selectedWord.word.length;
    } else {
      return x === selectedWord.x && y >= selectedWord.y && y < selectedWord.y + selectedWord.word.length;
    }
  };

  const handleCellClick = (x: number, y: number) => {
    if (!isCellActive(x, y)) return;
    
    if (selection?.x === x && selection?.y === y) {
      setSelection({ x, y, direction: selection.direction === 'across' ? 'down' : 'across' });
    } else {
      const word = words.find(w => {
        if (w.direction === 'across') {
          return y === w.y && x >= w.x && x < w.x + w.word.length;
        } else {
          return x === w.x && y >= w.y && y < w.y + w.word.length;
        }
      });
      if (word) {
        setSelection({ x, y, direction: word.direction });
      }
    }
  };

  const handleKeyDown = (x: number, y: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      updateCell(x, y, '');
      moveFocus(x, y, 'backward');
    } else if (e.key === 'ArrowRight') {
      moveFocus(x, y, 'right');
    } else if (e.key === 'ArrowLeft') {
      moveFocus(x, y, 'left');
    } else if (e.key === 'ArrowUp') {
      moveFocus(x, y, 'up');
    } else if (e.key === 'ArrowDown') {
      moveFocus(x, y, 'down');
    } else if (/^.$/.test(e.key) || /^[\u0600-\u06FF]$/.test(e.key)) {
      updateCell(x, y, e.key);
      moveFocus(x, y, 'forward');
    }
  };

  const moveFocus = (x: number, y: number, dir: 'forward' | 'backward' | 'up' | 'down' | 'left' | 'right') => {
    if (!selection) return;
    
    let nx = x, ny = y;
    const isRtl = language === 'ar';

    if (dir === 'forward') {
      if (selection.direction === 'across') nx += (isRtl ? -1 : 1);
      else ny += 1;
    } else if (dir === 'backward') {
      if (selection.direction === 'across') nx -= (isRtl ? -1 : 1);
      else ny -= 1;
    } else if (dir === 'right') nx += 1;
    else if (dir === 'left') nx -= 1;
    else if (dir === 'up') ny -= 1;
    else if (dir === 'down') ny += 1;

    if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize && isCellActive(nx, ny)) {
      setSelection({ ...selection, x: nx, y: ny });
    }
  };

  return (
    <div 
      className="grid gap-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg shadow-inner"
      style={{ 
        gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        width: '100%',
        maxWidth: 'min(90vw, 500px)',
        aspectRatio: '1 / 1'
      }}
    >
      {Array(gridSize).fill(null).map((_, y) => 
        Array(gridSize).fill(null).map((_, x) => {
          const active = isCellActive(x, y);
          const selected = isSelected(x, y);
          const highlighted = isInSelectedWord(x, y);
          const wrong = isInWrongWord(x, y);
          const num = getWordNumber(x, y);
          const userVal = userGrid[y][x];

          return (
            <div 
              key={`${x}-${y}`}
              onClick={() => handleCellClick(x, y)}
              className={`
                relative aspect-square flex items-center justify-center rounded-[4px] cursor-pointer
                transition-all duration-150 text-lg md:text-2xl font-bold uppercase
                ${active ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm' : 'bg-transparent border-transparent'}
                ${wrong ? '!bg-red-50 dark:!bg-red-900/30 !border-red-300 dark:!border-red-500/50' : ''}
                ${highlighted && !wrong ? 'bg-emerald-50 dark:bg-emerald-900/30' : ''}
                ${selected ? 'ring-2 ring-emerald-500 z-10' : ''}
              `}
            >
              {num && (
                <span className="absolute top-[2px] right-[4px] rtl:right-auto rtl:left-[4px] text-[10px] opacity-60 pointer-events-none">
                  {num}
                </span>
              )}
              {active && (
                <input
                  type="text"
                  value={userVal}
                  readOnly
                  className={`w-full h-full bg-transparent text-center focus:outline-none cursor-pointer ${wrong ? 'text-red-600 dark:text-red-400' : ''}`}
                  onKeyDown={(e) => handleKeyDown(x, y, e)}
                />
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default Grid;
