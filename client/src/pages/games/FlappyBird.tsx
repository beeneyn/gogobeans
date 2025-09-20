import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Bird {
  x: number;
  y: number;
  velocity: number;
}

interface Pipe {
  x: number;
  topHeight: number;
  gap: number;
  passed: boolean;
}

export default function FlappyBird() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver'>('paused');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('flappy-high-score') || '0');
  });

  // Game constants
  const CANVAS_WIDTH = 400;
  const CANVAS_HEIGHT = 600;
  const BIRD_SIZE = 30;
  const PIPE_WIDTH = 80;
  const PIPE_GAP = 150;
  const GRAVITY = 0.6;
  const JUMP_FORCE = -12;
  const PIPE_SPEED = 3;

  // Game state
  const bird = useRef<Bird>({ x: 80, y: CANVAS_HEIGHT / 2, velocity: 0 });
  const pipes = useRef<Pipe[]>([]);
  const gameLoop = useRef<NodeJS.Timeout>();

  const createPipe = useCallback((x: number) => {
    const minHeight = 50;
    const maxHeight = CANVAS_HEIGHT - PIPE_GAP - minHeight;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    return {
      x,
      topHeight,
      gap: PIPE_GAP,
      passed: false
    };
  }, []);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Update bird
    bird.current.velocity += GRAVITY;
    bird.current.y += bird.current.velocity;

    // Check ground/ceiling collision
    if (bird.current.y + BIRD_SIZE > CANVAS_HEIGHT || bird.current.y < 0) {
      setGameState('gameOver');
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('flappy-high-score', score.toString());
      }
      return;
    }

    // Update pipes
    pipes.current = pipes.current.filter(pipe => pipe.x > -PIPE_WIDTH);
    
    for (let pipe of pipes.current) {
      pipe.x -= PIPE_SPEED;
      
      // Check collision
      if (bird.current.x + BIRD_SIZE > pipe.x && 
          bird.current.x < pipe.x + PIPE_WIDTH) {
        if (bird.current.y < pipe.topHeight || 
            bird.current.y + BIRD_SIZE > pipe.topHeight + pipe.gap) {
          setGameState('gameOver');
          if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('flappy-high-score', score.toString());
          }
          return;
        }
      }
      
      // Check scoring
      if (!pipe.passed && bird.current.x > pipe.x + PIPE_WIDTH) {
        pipe.passed = true;
        setScore(prev => prev + 1);
      }
    }

    // Add new pipes
    if (pipes.current.length === 0 || 
        pipes.current[pipes.current.length - 1].x < CANVAS_WIDTH - 200) {
      pipes.current.push(createPipe(CANVAS_WIDTH));
    }
  }, [gameState, score, highScore, createPipe]);

  const jump = useCallback(() => {
    if (gameState === 'playing') {
      bird.current.velocity = JUMP_FORCE;
    }
  }, [gameState]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw pipes
    ctx.fillStyle = '#7C3626';
    for (let pipe of pipes.current) {
      // Top pipe
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
      // Bottom pipe
      ctx.fillRect(pipe.x, pipe.topHeight + pipe.gap, PIPE_WIDTH, 
                   CANVAS_HEIGHT - pipe.topHeight - pipe.gap);
      
      // Pipe caps
      ctx.fillStyle = '#654321';
      ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, PIPE_WIDTH + 10, 20);
      ctx.fillRect(pipe.x - 5, pipe.topHeight + pipe.gap, PIPE_WIDTH + 10, 20);
      ctx.fillStyle = '#7C3626';
    }

    // Draw bird
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(bird.current.x + BIRD_SIZE/2, bird.current.y + BIRD_SIZE/2, 
            BIRD_SIZE/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Bird eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(bird.current.x + BIRD_SIZE * 0.7, bird.current.y + BIRD_SIZE * 0.3, 
            3, 0, Math.PI * 2);
    ctx.fill();

    // Ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, CANVAS_HEIGHT - 50, CANVAS_WIDTH, 50);
  }, []);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'ArrowUp') {
      e.preventDefault();
      jump();
    }
  }, [jump]);

  const handleClick = useCallback(() => {
    jump();
  }, [jump]);

  const startGame = () => {
    bird.current = { x: 80, y: CANVAS_HEIGHT / 2, velocity: 0 };
    pipes.current = [];
    setScore(0);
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
    if (gameState === 'playing') {
      gameLoop.current = setInterval(updateGame, 20); // 50 FPS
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
  }, [gameState, updateGame]);

  useEffect(() => {
    draw();
  }, [draw, gameState]);

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Flappy Bird</h1>
          <p className="text-gray-300">Navigate through pipes! Click or press Space/↑ to flap.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg cursor-pointer"
              onClick={handleClick}
              data-testid="canvas-flappy-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-3xl font-mono text-yellow-400" data-testid="text-current-score">{score}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">High Score</h3>
                <p className="text-xl font-mono text-orange-400" data-testid="text-high-score">{highScore}</p>
              </div>

              <div className="space-y-2">
                {gameState === 'paused' && score === 0 && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-start-game"
                  >
                    Start Game
                  </Button>
                )}
                
                {gameState === 'paused' && score > 0 && (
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
                  <li>Space/↑: Flap</li>
                  <li>Click: Flap</li>
                  <li>Avoid the pipes!</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}