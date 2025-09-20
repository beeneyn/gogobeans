import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Brick {
  x: number;
  y: number;
  width: number;
  height: number;
  destroyed: boolean;
  color: string;
  points: number;
}

export default function Breakout() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver' | 'won'>('paused');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('breakout-high-score') || '0');
  });

  // Game constants
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;
  const BALL_SIZE = 15;
  const PADDLE_WIDTH = 100;
  const PADDLE_HEIGHT = 15;
  const BRICK_ROWS = 5;
  const BRICK_COLS = 10;
  const BRICK_WIDTH = 75;
  const BRICK_HEIGHT = 20;
  const BRICK_PADDING = 5;

  // Game state
  const ball = useRef<Ball>({ x: 400, y: 300, dx: 5, dy: -5 });
  const paddle = useRef<Paddle>({ 
    x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2, 
    y: CANVAS_HEIGHT - 50, 
    width: PADDLE_WIDTH, 
    height: PADDLE_HEIGHT 
  });
  const bricks = useRef<Brick[]>([]);
  const keys = useRef<{ [key: string]: boolean }>({});
  const gameLoop = useRef<NodeJS.Timeout>();

  const createBricks = useCallback(() => {
    const newBricks: Brick[] = [];
    const colors = ['#FF0000', '#FF8000', '#FFFF00', '#00FF00', '#0080FF'];
    const points = [50, 40, 30, 20, 10];
    
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        newBricks.push({
          x: col * (BRICK_WIDTH + BRICK_PADDING) + BRICK_PADDING + 35,
          y: row * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_PADDING + 50,
          width: BRICK_WIDTH,
          height: BRICK_HEIGHT,
          destroyed: false,
          color: colors[row],
          points: points[row]
        });
      }
    }
    return newBricks;
  }, []);

  const resetBall = useCallback(() => {
    ball.current = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      dx: (Math.random() > 0.5 ? 1 : -1) * (3 + level),
      dy: -Math.abs(3 + level)
    };
  }, [level]);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Move paddle
    if (keys.current['ArrowLeft'] && paddle.current.x > 0) {
      paddle.current.x -= 8;
    }
    if (keys.current['ArrowRight'] && paddle.current.x < CANVAS_WIDTH - paddle.current.width) {
      paddle.current.x += 8;
    }

    // Move ball
    ball.current.x += ball.current.dx;
    ball.current.y += ball.current.dy;

    // Ball collision with walls
    if (ball.current.x <= 0 || ball.current.x >= CANVAS_WIDTH - BALL_SIZE) {
      ball.current.dx = -ball.current.dx;
    }
    if (ball.current.y <= 0) {
      ball.current.dy = -ball.current.dy;
    }

    // Ball collision with paddle
    if (ball.current.y + BALL_SIZE >= paddle.current.y &&
        ball.current.y <= paddle.current.y + paddle.current.height &&
        ball.current.x + BALL_SIZE >= paddle.current.x &&
        ball.current.x <= paddle.current.x + paddle.current.width) {
      
      // Calculate hit position on paddle for angle
      const hitPos = (ball.current.x - paddle.current.x) / paddle.current.width;
      const angle = (hitPos - 0.5) * Math.PI / 3; // Max 60 degrees
      const speed = Math.sqrt(ball.current.dx ** 2 + ball.current.dy ** 2);
      
      ball.current.dx = Math.sin(angle) * speed;
      ball.current.dy = -Math.abs(Math.cos(angle) * speed);
    }

    // Ball collision with bricks
    for (let brick of bricks.current) {
      if (!brick.destroyed &&
          ball.current.x < brick.x + brick.width &&
          ball.current.x + BALL_SIZE > brick.x &&
          ball.current.y < brick.y + brick.height &&
          ball.current.y + BALL_SIZE > brick.y) {
        
        brick.destroyed = true;
        setScore(prev => prev + brick.points);
        ball.current.dy = -ball.current.dy;
        break;
      }
    }

    // Check if all bricks destroyed
    if (bricks.current.every(brick => brick.destroyed)) {
      setLevel(prev => prev + 1);
      bricks.current = createBricks();
      resetBall();
      return;
    }

    // Ball falls below paddle
    if (ball.current.y > CANVAS_HEIGHT) {
      setLives(prev => {
        const newLives = prev - 1;
        if (newLives <= 0) {
          setGameState('gameOver');
          if (score > highScore) {
            setHighScore(score);
            localStorage.setItem('breakout-high-score', score.toString());
          }
        } else {
          resetBall();
        }
        return newLives;
      });
    }
  }, [gameState, level, score, highScore, createBricks, resetBall]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw bricks
    for (let brick of bricks.current) {
      if (!brick.destroyed) {
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeRect(brick.x, brick.y, brick.width, brick.height);
      }
    }

    // Draw paddle
    ctx.fillStyle = '#7C3626';
    ctx.fillRect(paddle.current.x, paddle.current.y, paddle.current.width, paddle.current.height);

    // Draw ball
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.arc(ball.current.x + BALL_SIZE/2, ball.current.y + BALL_SIZE/2, BALL_SIZE/2, 0, Math.PI * 2);
    ctx.fill();

    // Draw UI
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '20px monospace';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.fillText(`Lives: ${lives}`, 20, 55);
    ctx.fillText(`Level: ${level}`, CANVAS_WIDTH - 120, 30);
  }, [score, lives, level]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = true;
    
    if (e.key === ' ') {
      e.preventDefault();
      if (gameState === 'playing') {
        setGameState('paused');
      }
    }
  }, [gameState]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = false;
  }, []);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setLevel(1);
    bricks.current = createBricks();
    resetBall();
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
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    if (gameState === 'playing') {
      gameLoop.current = setInterval(updateGame, 16); // ~60 FPS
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
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Breakout</h1>
          <p className="text-gray-300">Break all the bricks with the ball! Use arrow keys to move the paddle.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg"
              data-testid="canvas-breakout-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-2xl font-mono text-yellow-400" data-testid="text-current-score">{score}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Lives</h3>
                <p className="text-xl font-mono text-red-400" data-testid="text-lives">{lives}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Level</h3>
                <p className="text-xl font-mono text-blue-400" data-testid="text-level">{level}</p>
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
                  <li>← → Move paddle</li>
                  <li>Space: Pause</li>
                </ul>
                <div className="mt-2">
                  <h4 className="font-bold mb-1">Scoring:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>Red: 50 points</li>
                    <li>Orange: 40 points</li>
                    <li>Yellow: 30 points</li>
                    <li>Green: 20 points</li>
                    <li>Blue: 10 points</li>
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}