import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Leaderboards } from '@/components/Leaderboards';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { queryClient } from '@/lib/queryClient';

interface Position {
  x: number;
  y: number;
}

export default function Snake() {
  // Game constants
  const CANVAS_SIZE = 400;
  const SNAKE_SIZE = 20;
  const INITIAL_SPEED = 120;
  const GAME_SPEED = INITIAL_SPEED; // Slightly faster for better performance
  const SPEED_INCREASE = 5;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver'>('paused');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('snake-high-score') || '0');
  });
  const [isSubmittingScore, setIsSubmittingScore] = useState(false);
  
  // Performance optimization refs
  const frameRequest = useRef<number>();

  const { user } = useAuth();
  const { toast } = useToast();

  // Game state - ensure all positions are grid-aligned
  const snake = useRef<Position[]>([{ x: 200, y: 200 }]);
  const direction = useRef<Position>({ x: 0, y: 0 });
  const food = useRef<Position>({ x: 100, y: 100 });
  const gameLoop = useRef<number | undefined>();
  const updateRef = useRef<() => void>(() => {});
  const gameLoopRunning = useRef<boolean>(false);

  const generateFood = useCallback(() => {
    const maxPos = CANVAS_SIZE - SNAKE_SIZE;
    food.current = {
      x: Math.floor(Math.random() * (maxPos / SNAKE_SIZE)) * SNAKE_SIZE,
      y: Math.floor(Math.random() * (maxPos / SNAKE_SIZE)) * SNAKE_SIZE,
    };
  }, []);

  const submitScore = useCallback(async (finalScore: number, finalLevel: number) => {
    if (!user || isSubmittingScore) return;
    
    setIsSubmittingScore(true);
    try {
      const response = await fetch('/api/leaderboards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          game_name: 'snake',
          score: finalScore,
          level: finalLevel,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        // Invalidate and refetch leaderboards
        await queryClient.invalidateQueries({ queryKey: [`/api/leaderboards/snake`] });
        
        if (result.message && result.message.includes('not high enough')) {
          toast({
            title: "Score recorded!",
            description: `Your score of ${finalScore.toLocaleString()} was recorded, but didn't make the top rankings this time.`,
          });
        } else {
          toast({
            title: "High score achieved!",
            description: `Your score of ${finalScore.toLocaleString()} has been added to the leaderboards!`,
          });
        }
      } else {
        throw new Error('Failed to submit score');
      }
    } catch (error) {
      console.error('Score submission error:', error);
      toast({
        title: "Score submission failed",
        description: "Unable to submit your score to the leaderboards. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingScore(false);
    }
  }, [user, isSubmittingScore, toast]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake
    ctx.fillStyle = '#7C3626';
    snake.current.forEach((segment, index) => {
      if (index === 0) {
        // Head is slightly different color
        ctx.fillStyle = '#A0522D';
      } else {
        ctx.fillStyle = '#7C3626';
      }
      ctx.fillRect(segment.x, segment.y, SNAKE_SIZE, SNAKE_SIZE);
    });

    // Draw food
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(food.current.x, food.current.y, SNAKE_SIZE, SNAKE_SIZE);

    // Draw grid lines
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_SIZE; i += SNAKE_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }
  }, []);

  const checkCollision = useCallback((head: Position) => {
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_SIZE || head.y < 0 || head.y >= CANVAS_SIZE) {
      return true;
    }
    // Self collision - skip the head (first segment) since it will move
    for (let i = 1; i < snake.current.length; i++) {
      const segment = snake.current[i];
      if (head.x === segment.x && head.y === segment.y) {
        return true;
      }
    }
    return false;
  }, []);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing' || !gameLoopRunning.current) return;

    // Don't update if direction is still (0, 0) - snake hasn't started moving yet
    if (direction.current.x === 0 && direction.current.y === 0) {
      return;
    }

    const head = { ...snake.current[0] };
    const oldPosition = { x: head.x, y: head.y };
    head.x += direction.current.x;
    head.y += direction.current.y;
    
    // Check if we're eating food this turn
    const eatingFood = head.x === food.current.x && head.y === food.current.y;
    
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_SIZE || head.y < 0 || head.y >= CANVAS_SIZE) {
      setGameState('gameOver');
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('snake-high-score', score.toString());
      }
      // Submit score to leaderboards if user is logged in and score is meaningful
      if (user && score > 0) {
        submitScore(score, level);
      }
      return;
    }
    
    // Self collision - if not eating food, ignore the tail since it will move
    const ignoreIndex = eatingFood ? -1 : snake.current.length - 1;
    for (let i = 1; i < snake.current.length; i++) {
      if (i === ignoreIndex) continue; // Skip tail if it will be removed
      const segment = snake.current[i];
      if (head.x === segment.x && head.y === segment.y) {
        setGameState('gameOver');
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('snake-high-score', score.toString());
        }
        // Submit score to leaderboards if user is logged in and score is meaningful
        if (user && score > 0) {
          submitScore(score, level);
        }
        return;
      }
    }

    snake.current.unshift(head);

    // Handle food collision
    if (eatingFood) {
      setScore(prev => {
        const newScore = prev + 10;
        // Increase level every 50 points
        const newLevel = Math.floor(newScore / 50) + 1;
        if (newLevel > level) {
          setLevel(newLevel);
        }
        return newScore;
      });
      generateFood();
    } else {
      snake.current.pop();
    }
    
    // Redraw the canvas after each game update
    draw();
  }, [gameState, generateFood, draw, score, highScore, level, user, submitScore]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    const { x: currentX, y: currentY } = direction.current;
    const oldDirection = { x: currentX, y: currentY };
    
    switch (e.key) {
      case 'ArrowUp':
        if (currentY === 0) direction.current = { x: 0, y: -SNAKE_SIZE };
        break;
      case 'ArrowDown':
        if (currentY === 0) direction.current = { x: 0, y: SNAKE_SIZE };
        break;
      case 'ArrowLeft':
        if (currentX === 0) direction.current = { x: -SNAKE_SIZE, y: 0 };
        break;
      case 'ArrowRight':
        if (currentX === 0) direction.current = { x: SNAKE_SIZE, y: 0 };
        break;
      case ' ':
        e.preventDefault();
        setGameState('paused');
        break;
    }
    
  }, [gameState]);

  const startGame = () => {
    // Clean up any existing game loop
    if (gameLoop.current) {
      window.clearInterval(gameLoop.current);
      gameLoop.current = undefined;
      gameLoopRunning.current = false;
    }
    
    // Reset all game state
    snake.current = [{ x: 200, y: 200 }];
    direction.current = { x: 0, y: 0 };
    setScore(0);
    setLevel(1);
    generateFood();
    
    setGameState('playing');
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const resetGame = () => {
    // Clean up existing game loop
    if (gameLoop.current) {
      window.clearInterval(gameLoop.current);
      gameLoop.current = undefined;
    }
    // Force a small delay to ensure cleanup
    setTimeout(() => {
      startGame();
    }, 50);
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  // Keep updateRef current
  useEffect(() => {
    updateRef.current = updateGame;
  }, [updateGame]);

  // Stable game loop that doesn't depend on updateGame identity
  useEffect(() => {
    // Always clear any existing game loop first
    if (gameLoop.current) {
      window.clearInterval(gameLoop.current);
      gameLoop.current = undefined;
      gameLoopRunning.current = false;
    }

    if (gameState === 'playing' && !gameLoopRunning.current) {
      const currentSpeed = Math.max(60, INITIAL_SPEED - (level - 1) * SPEED_INCREASE);
      
      gameLoopRunning.current = true;
      gameLoop.current = window.setInterval(() => {
        if (gameLoopRunning.current) {
          updateRef.current();
        }
      }, currentSpeed);
      
    }

    return () => {
      if (gameLoop.current) {
        window.clearInterval(gameLoop.current);
        gameLoop.current = undefined;
        gameLoopRunning.current = false;
      }
    };
  }, [gameState, level]); // Minimal dependencies

  useEffect(() => {
    draw();
  }, [draw, gameState, score]); // Add score to trigger redraws

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Snake</h1>
          <p className="text-gray-300">Use arrow keys to control the snake. Avoid walls and yourself!</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="border-2 border-gray-600 rounded-lg"
              data-testid="canvas-snake-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-2xl font-mono text-yellow-400" data-testid="text-current-score">{score}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">High Score</h3>
                <p className="text-xl font-mono text-orange-400" data-testid="text-high-score">{highScore}</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white mb-2">Level</h3>
                <p className="text-xl font-mono text-blue-400" data-testid="text-level">{level}</p>
              </div>

              <div className="space-y-2">
                {gameState === 'paused' && snake.current.length === 1 && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-start-game"
                  >
                    Start Game
                  </Button>
                )}
                
                {gameState === 'paused' && snake.current.length > 1 && (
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
                    {isSubmittingScore && (
                      <p className="text-yellow-400 text-sm text-center">Submitting score...</p>
                    )}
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
                  <li>↑ ↓ ← → Move</li>
                  <li>Space: Pause</li>
                </ul>
              </div>
            </div>
          </Card>

          <div className="xl:block">
            <Leaderboards 
              gameName="snake" 
              title="Snake" 
              maxEntries={10}
            />
          </div>
        </div>
      </div>
    </div>
  );
}