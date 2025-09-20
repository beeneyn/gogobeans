import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Position {
  x: number;
  y: number;
}

interface Piece {
  shape: number[][];
  position: Position;
  color: string;
}

const TETRIS_PIECES = [
  // I-piece
  { shape: [[1, 1, 1, 1]], color: '#00FFFF' },
  // O-piece  
  { shape: [[1, 1], [1, 1]], color: '#FFFF00' },
  // T-piece
  { shape: [[0, 1, 0], [1, 1, 1]], color: '#800080' },
  // S-piece
  { shape: [[0, 1, 1], [1, 1, 0]], color: '#00FF00' },
  // Z-piece
  { shape: [[1, 1, 0], [0, 1, 1]], color: '#FF0000' },
  // J-piece
  { shape: [[1, 0, 0], [1, 1, 1]], color: '#0000FF' },
  // L-piece
  { shape: [[0, 0, 1], [1, 1, 1]], color: '#FFA500' }
];

export default function Tetris() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver'>('paused');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lines, setLines] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('tetris-high-score') || '0');
  });

  // Game constants
  const CANVAS_WIDTH = 300;
  const CANVAS_HEIGHT = 600;
  const BLOCK_SIZE = 30;
  const BOARD_WIDTH = CANVAS_WIDTH / BLOCK_SIZE;
  const BOARD_HEIGHT = CANVAS_HEIGHT / BLOCK_SIZE;

  // Game state
  const board = useRef<string[][]>(Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill('')));
  const currentPiece = useRef<Piece | null>(null);
  const gameLoop = useRef<NodeJS.Timeout>();
  const dropSpeed = useRef(1000);

  const createPiece = useCallback(() => {
    const pieceTemplate = TETRIS_PIECES[Math.floor(Math.random() * TETRIS_PIECES.length)];
    return {
      shape: pieceTemplate.shape,
      position: { x: Math.floor(BOARD_WIDTH / 2) - Math.floor(pieceTemplate.shape[0].length / 2), y: 0 },
      color: pieceTemplate.color
    };
  }, []);

  const rotatePiece = useCallback((piece: number[][]) => {
    const rotated = piece[0].map((_, index) => 
      piece.map(row => row[index]).reverse()
    );
    return rotated;
  }, []);

  const canMovePiece = useCallback((piece: Piece, newPosition: Position, newShape?: number[][]) => {
    const shape = newShape || piece.shape;
    
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x]) {
          const newX = newPosition.x + x;
          const newY = newPosition.y + y;
          
          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
            return false;
          }
          
          if (newY >= 0 && board.current[newY][newX]) {
            return false;
          }
        }
      }
    }
    return true;
  }, []);

  const placePiece = useCallback((piece: Piece) => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const boardX = piece.position.x + x;
          const boardY = piece.position.y + y;
          if (boardY >= 0) {
            board.current[boardY][boardX] = piece.color;
          }
        }
      }
    }
  }, []);

  const clearLines = useCallback(() => {
    let linesCleared = 0;
    
    for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
      if (board.current[y].every(cell => cell !== '')) {
        board.current.splice(y, 1);
        board.current.unshift(Array(BOARD_WIDTH).fill(''));
        linesCleared++;
        y++; // Check the same line again
      }
    }
    
    if (linesCleared > 0) {
      const points = [0, 40, 100, 300, 1200][linesCleared] * level;
      setScore(prev => prev + points);
      setLines(prev => {
        const newLines = prev + linesCleared;
        setLevel(Math.floor(newLines / 10) + 1);
        return newLines;
      });
    }
  }, [level]);

  const dropPiece = useCallback(() => {
    if (!currentPiece.current || gameState !== 'playing') return;

    const newPosition = { ...currentPiece.current.position, y: currentPiece.current.position.y + 1 };
    
    if (canMovePiece(currentPiece.current, newPosition)) {
      currentPiece.current.position = newPosition;
    } else {
      placePiece(currentPiece.current);
      clearLines();
      
      const newPiece = createPiece();
      if (!canMovePiece(newPiece, newPiece.position)) {
        setGameState('gameOver');
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('tetris-high-score', score.toString());
        }
        return;
      }
      currentPiece.current = newPiece;
    }
  }, [gameState, canMovePiece, placePiece, clearLines, createPiece, score, highScore]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw board
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      for (let x = 0; x < BOARD_WIDTH; x++) {
        if (board.current[y][x]) {
          ctx.fillStyle = board.current[y][x];
          ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
          // Add a subtle border for better visual separation
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        }
      }
    }

    // Draw current piece
    if (currentPiece.current) {
      ctx.fillStyle = currentPiece.current.color;
      for (let y = 0; y < currentPiece.current.shape.length; y++) {
        for (let x = 0; x < currentPiece.current.shape[y].length; x++) {
          if (currentPiece.current.shape[y][x]) {
            const drawX = (currentPiece.current.position.x + x) * BLOCK_SIZE;
            const drawY = (currentPiece.current.position.y + y) * BLOCK_SIZE;
            ctx.fillRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
            ctx.strokeStyle = '#333';
            ctx.strokeRect(drawX, drawY, BLOCK_SIZE, BLOCK_SIZE);
          }
        }
      }
    }

    // Draw grid (optimized - only draw visible lines)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.3;
    for (let x = 1; x < BOARD_WIDTH; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE, 0);
      ctx.lineTo(x * BLOCK_SIZE, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 1; y < BOARD_HEIGHT; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE);
      ctx.lineTo(CANVAS_WIDTH, y * BLOCK_SIZE);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;
  }, []);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!currentPiece.current || gameState !== 'playing') return;

    switch (e.key) {
      case 'ArrowLeft':
        const leftPos = { ...currentPiece.current.position, x: currentPiece.current.position.x - 1 };
        if (canMovePiece(currentPiece.current, leftPos)) {
          currentPiece.current.position = leftPos;
        }
        break;
      case 'ArrowRight':
        const rightPos = { ...currentPiece.current.position, x: currentPiece.current.position.x + 1 };
        if (canMovePiece(currentPiece.current, rightPos)) {
          currentPiece.current.position = rightPos;
        }
        break;
      case 'ArrowDown':
        dropPiece();
        break;
      case 'ArrowUp':
        const rotatedShape = rotatePiece(currentPiece.current.shape);
        if (canMovePiece(currentPiece.current, currentPiece.current.position, rotatedShape)) {
          currentPiece.current.shape = rotatedShape;
        }
        break;
      case ' ':
        e.preventDefault();
        while (canMovePiece(currentPiece.current, { ...currentPiece.current.position, y: currentPiece.current.position.y + 1 })) {
          currentPiece.current.position.y++;
        }
        dropPiece();
        break;
    }
  }, [gameState, canMovePiece, dropPiece, rotatePiece]);

  const startGame = () => {
    board.current = Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(''));
    currentPiece.current = createPiece();
    setScore(0);
    setLevel(1);
    setLines(0);
    setGameState('playing');
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const resetGame = () => {
    if (gameLoop.current) {
      clearInterval(gameLoop.current);
    }
    startGame();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    dropSpeed.current = Math.max(50, 1000 - (level - 1) * 100);
  }, [level]);

  useEffect(() => {
    if (gameState === 'playing') {
      if (gameLoop.current) {
        clearInterval(gameLoop.current);
      }
      gameLoop.current = setInterval(dropPiece, dropSpeed.current);
    } else {
      if (gameLoop.current) {
        clearInterval(gameLoop.current);
      }
    }

    return () => {
      if (gameLoop.current) {
        clearInterval(gameLoop.current);
      }
    };
  }, [gameState, dropPiece, level]); // Add level dependency for speed changes

  useEffect(() => {
    draw();
  }, [draw, gameState]);

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Tetris</h1>
          <p className="text-gray-300">Arrange falling blocks to clear lines!</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg"
              data-testid="canvas-tetris-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-2xl font-mono text-yellow-400" data-testid="text-current-score">{score}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Level</h3>
                <p className="text-xl font-mono text-blue-400" data-testid="text-current-level">{level}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Lines</h3>
                <p className="text-xl font-mono text-green-400" data-testid="text-lines-cleared">{lines}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">High Score</h3>
                <p className="text-xl font-mono text-orange-400" data-testid="text-high-score">{highScore}</p>
              </div>

              <div className="space-y-2">
                {gameState === 'paused' && !currentPiece.current && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-start-game"
                  >
                    Start Game
                  </Button>
                )}
                
                {gameState === 'paused' && currentPiece.current && (
                  <Button 
                    onClick={resumeGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-resume-game"
                  >
                    Resume
                  </Button>
                )}
                
                {gameState === 'gameOver' && (
                  <>
                    <p className="text-red-400 font-bold text-center">Game Over!</p>
                    <Button 
                      onClick={resetGame} 
                      className="w-full bg-brown hover:bg-brown/80"
                      data-testid="button-restart-game"
                    >
                      Play Again
                    </Button>
                  </>
                )}
                
                {gameState === 'playing' && (
                  <Button 
                    onClick={() => setGameState('paused')} 
                    className="w-full bg-gray-600 hover:bg-gray-500"
                    data-testid="button-pause-game"
                  >
                    Pause
                  </Button>
                )}
              </div>

              <div className="mt-6 text-sm text-gray-400">
                <h4 className="font-bold mb-2">Controls:</h4>
                <ul className="space-y-1">
                  <li>← → Move</li>
                  <li>↓ Soft Drop</li>
                  <li>↑ Rotate</li>
                  <li>Space: Hard Drop</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}