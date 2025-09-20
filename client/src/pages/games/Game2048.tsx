import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

type Grid = number[][];

interface TileState {
  value: number;
  isNew?: boolean;
  isMerged?: boolean;
  prevPosition?: { row: number; col: number };
}

type TileGrid = TileState[][];

export default function Game2048() {
  // Create shared initial grids to ensure synchronization
  const initialGridData = (() => {
    const initialGrid = initializeGrid();
    return {
      grid: initialGrid,
      tileGrid: initializeTileGridFrom(initialGrid)
    };
  })();

  const [grid, setGrid] = useState<Grid>(initialGridData.grid);
  const [tileGrid, setTileGrid] = useState<TileGrid>(initialGridData.tileGrid);
  const [score, setScore] = useState(0);
  const [scoreIncrement, setScoreIncrement] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    return parseInt(localStorage.getItem('2048-best-score') || '0');
  });
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [hasWon, setHasWon] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  function initializeGrid(): Grid {
    const newGrid = Array(4).fill(null).map(() => Array(4).fill(0));
    addRandomTile(newGrid);
    addRandomTile(newGrid);
    return newGrid;
  }

  function initializeTileGridFrom(grid: Grid): TileGrid {
    return grid.map((row, i) => 
      row.map((cell, j) => ({
        value: cell,
        isNew: cell !== 0,
        isMerged: false
      }))
    );
  }

  function initializeTileGrid(): TileGrid {
    const grid = initializeGrid();
    return initializeTileGridFrom(grid);
  }

  function addRandomTile(grid: Grid): [number, number] | null {
    const emptyCells: Array<[number, number]> = [];
    
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) {
          emptyCells.push([i, j]);
        }
      }
    }
    
    if (emptyCells.length > 0) {
      const randomIndex = Math.floor(Math.random() * emptyCells.length);
      const [row, col] = emptyCells[randomIndex];
      grid[row][col] = Math.random() < 0.9 ? 2 : 4;
      return [row, col];
    }
    return null;
  }

  function moveLeft(grid: Grid): { newGrid: Grid; points: number; mergedPositions: Array<[number, number]> } {
    let points = 0;
    const mergedPositions: Array<[number, number]> = [];
    const newGrid = grid.map((row, rowIndex) => {
      // Filter out zeros and move tiles left
      const filtered = row.filter(cell => cell !== 0);
      
      // Merge adjacent equal tiles
      const merged: number[] = [];
      let i = 0;
      while (i < filtered.length) {
        if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
          const mergedValue = filtered[i] * 2;
          merged.push(mergedValue);
          points += mergedValue;
          
          // Track merged position (left tile position after filtering)
          mergedPositions.push([rowIndex, merged.length - 1]);
          
          if (mergedValue === 2048 && !hasWon) {
            setHasWon(true);
            setGameState('won');
          }
          
          i += 2;
        } else {
          merged.push(filtered[i]);
          i++;
        }
      }
      
      // Fill remaining positions with zeros
      while (merged.length < 4) {
        merged.push(0);
      }
      
      return merged;
    });
    
    return { newGrid, points, mergedPositions };
  }

  function rotateGrid(grid: Grid): Grid {
    const rotated = Array(4).fill(null).map(() => Array(4).fill(0));
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        rotated[j][3 - i] = grid[i][j];
      }
    }
    return rotated;
  }

  function gridsEqual(grid1: Grid, grid2: Grid): boolean {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid1[i][j] !== grid2[i][j]) {
          return false;
        }
      }
    }
    return true;
  }

  function canMove(grid: Grid): boolean {
    // Check for empty cells
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) return true;
      }
    }
    
    // Check for possible merges
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const current = grid[i][j];
        if ((i < 3 && grid[i + 1][j] === current) || 
            (j < 3 && grid[i][j + 1] === current)) {
          return true;
        }
      }
    }
    
    return false;
  }

  const move = useCallback((direction: 'left' | 'right' | 'up' | 'down') => {
    if (gameState !== 'playing' || isAnimating) return;
    
    let workingGrid = [...grid.map(row => [...row])];
    let rotations = 0;
    
    // Rotate grid to make all moves equivalent to left moves
    switch (direction) {
      case 'up':
        rotations = 3;
        break;
      case 'right':
        rotations = 2;
        break;
      case 'down':
        rotations = 1;
        break;
    }
    
    for (let i = 0; i < rotations; i++) {
      workingGrid = rotateGrid(workingGrid);
    }
    
    const { newGrid: movedGrid, points, mergedPositions } = moveLeft(workingGrid);
    
    // Rotate back
    let finalGrid = movedGrid;
    let rotatedMergedPositions = mergedPositions;
    for (let i = 0; i < (4 - rotations) % 4; i++) {
      finalGrid = rotateGrid(finalGrid);
      // Rotate merged positions back too
      rotatedMergedPositions = rotatedMergedPositions.map(([row, col]) => [3 - col, row]);
    }
    
    // Check if move was valid (grid changed)
    if (!gridsEqual(grid, finalGrid)) {
      setIsAnimating(true);
      
      // Update tile grid with merge animation states
      const newTileGrid = finalGrid.map((row, i) => 
        row.map((cell, j) => ({
          value: cell,
          isNew: false,
          isMerged: rotatedMergedPositions.some(([r, c]) => r === i && c === j)
        }))
      );
      
      setTileGrid(newTileGrid);
      
      // Add new tile after a short delay for animation
      setTimeout(() => {
        const newTilePos = addRandomTile(finalGrid);
        const finalTileGrid = finalGrid.map((row, i) => 
          row.map((cell, j) => ({
            value: cell,
            isNew: newTilePos ? newTilePos[0] === i && newTilePos[1] === j : false,
            isMerged: false
          }))
        );
        
        setGrid(finalGrid);
        setTileGrid(finalTileGrid);
        setScoreIncrement(points);
        
        setScore(prev => {
          const newScore = prev + points;
          if (newScore > bestScore) {
            setBestScore(newScore);
            localStorage.setItem('2048-best-score', newScore.toString());
          }
          return newScore;
        });
        
        // Clear animation states
        setTimeout(() => {
          setScoreIncrement(0);
          setIsAnimating(false);
          const cleanTileGrid = finalGrid.map((row, i) => 
            row.map((cell, j) => ({
              value: cell,
              isNew: false,
              isMerged: false
            }))
          );
          setTileGrid(cleanTileGrid);
        }, 300);
        
        // Check for game over
        if (!canMove(finalGrid)) {
          setGameState('lost');
        }
      }, 150);
    }
  }, [grid, gameState, bestScore, hasWon]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        move('left');
        break;
      case 'ArrowRight':
        e.preventDefault();
        move('right');
        break;
      case 'ArrowUp':
        e.preventDefault();
        move('up');
        break;
      case 'ArrowDown':
        e.preventDefault();
        move('down');
        break;
    }
  }, [move]);

  const restartGame = () => {
    const newGrid = initializeGrid();
    setGrid(newGrid);
    setTileGrid(initializeTileGridFrom(newGrid));
    setScore(0);
    setScoreIncrement(0);
    setGameState('playing');
    setHasWon(false);
    setIsAnimating(false);
  };

  const continueGame = () => {
    setGameState('playing');
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const getTileColor = (value: number): string => {
    const colors: { [key: number]: string } = {
      0: 'bg-gray-600',
      2: 'bg-yellow-200 text-gray-800',
      4: 'bg-yellow-300 text-gray-800',
      8: 'bg-orange-300 text-white',
      16: 'bg-orange-400 text-white',
      32: 'bg-red-400 text-white',
      64: 'bg-red-500 text-white',
      128: 'bg-yellow-400 text-white',
      256: 'bg-yellow-500 text-white',
      512: 'bg-yellow-600 text-white',
      1024: 'bg-orange-500 text-white',
      2048: 'bg-orange-600 text-white',
    };
    return colors[value] || 'bg-purple-500 text-white';
  };

  const getTileSize = (value: number): string => {
    if (value >= 1000) return 'text-xl';
    if (value >= 100) return 'text-2xl';
    return 'text-3xl';
  };

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">2048</h1>
          <p className="text-gray-300">Use arrow keys to move tiles. Combine numbers to reach 2048!</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <div className="grid grid-cols-4 gap-2 w-80 h-80">
              {tileGrid.map((row, i) =>
                row.map((tile, j) => (
                  <div
                    key={`${i}-${j}`}
                    className={`
                      flex items-center justify-center font-bold rounded-lg transition-all duration-200 ease-in-out
                      ${getTileColor(tile.value)} ${getTileSize(tile.value)}
                      ${tile.isNew ? 'animate-tile-appear' : ''}
                      ${tile.isMerged ? 'animate-tile-merge' : ''}
                    `}
                    style={{
                      transform: tile.isNew ? 'scale(0)' : 'scale(1)',
                      animation: tile.isNew ? 'tileAppear 0.3s ease-out forwards' : 
                                tile.isMerged ? 'tileMerge 0.3s ease-out' : 'none'
                    }}
                    data-testid={`tile-${i}-${j}`}
                  >
                    {tile.value !== 0 && tile.value}
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-2xl font-mono text-yellow-400 relative" data-testid="text-current-score">
                  {score}
                  {scoreIncrement > 0 && (
                    <span 
                      className="absolute left-full ml-2 text-green-400 text-lg animate-score-popup"
                      style={{ animation: 'scorePopup 1s ease-out forwards' }}
                    >
                      +{scoreIncrement}
                    </span>
                  )}
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Best</h3>
                <p className="text-xl font-mono text-orange-400" data-testid="text-best-score">{bestScore}</p>
              </div>

              <div className="space-y-2">
                {gameState === 'won' && (
                  <div className="space-y-2">
                    <p className="text-yellow-400 font-bold text-center">You Win!</p>
                    <Button 
                      onClick={continueGame} 
                      className="w-full bg-green-600 hover:bg-green-500"
                      data-testid="button-continue"
                    >
                      Keep Playing
                    </Button>
                  </div>
                )}
                
                {gameState === 'lost' && (
                  <div className="space-y-2">
                    <p className="text-red-400 font-bold text-center">Game Over!</p>
                  </div>
                )}
                
                <Button 
                  onClick={restartGame} 
                  className="w-full bg-brown hover:bg-brown/80"
                  data-testid="button-restart"
                >
                  New Game
                </Button>
              </div>

              <div className="mt-6 text-sm text-gray-400">
                <h4 className="font-bold mb-2">How to Play:</h4>
                <ul className="space-y-1">
                  <li>Use arrow keys to move</li>
                  <li>Tiles merge when they touch</li>
                  <li>Reach 2048 to win!</li>
                  <li>Keep going for higher scores</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}