import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Position {
  x: number;
  y: number;
}

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  speed: number;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

export default function Pong() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver'>('paused');
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [winner, setWinner] = useState<string>('');

  // Game constants
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 400;
  const PADDLE_WIDTH = 20;
  const PADDLE_HEIGHT = 80;
  const BALL_SIZE = 15;
  const WINNING_SCORE = 7;

  // Game state
  const ball = useRef<Ball>({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    dx: 5,
    dy: 3,
    speed: 5
  });

  const player1 = useRef<Paddle>({
    x: 20,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    speed: 6
  });

  const player2 = useRef<Paddle>({
    x: CANVAS_WIDTH - 40,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    speed: 6
  });

  const keys = useRef<{ [key: string]: boolean }>({});
  const gameLoop = useRef<NodeJS.Timeout>();

  const resetBall = useCallback(() => {
    ball.current = {
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      dx: Math.random() > 0.5 ? 5 : -5,
      dy: (Math.random() - 0.5) * 6,
      speed: 5
    };
  }, []);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Move paddles
    if (keys.current['w'] && player1.current.y > 0) {
      player1.current.y -= player1.current.speed;
    }
    if (keys.current['s'] && player1.current.y < CANVAS_HEIGHT - PADDLE_HEIGHT) {
      player1.current.y += player1.current.speed;
    }
    if (keys.current['ArrowUp'] && player2.current.y > 0) {
      player2.current.y -= player2.current.speed;
    }
    if (keys.current['ArrowDown'] && player2.current.y < CANVAS_HEIGHT - PADDLE_HEIGHT) {
      player2.current.y += player2.current.speed;
    }

    // Move ball
    ball.current.x += ball.current.dx;
    ball.current.y += ball.current.dy;

    // Ball collision with top/bottom walls
    if (ball.current.y <= 0 || ball.current.y >= CANVAS_HEIGHT - BALL_SIZE) {
      ball.current.dy = -ball.current.dy;
    }

    // Ball collision with paddles
    const ballCenterX = ball.current.x + BALL_SIZE / 2;
    const ballCenterY = ball.current.y + BALL_SIZE / 2;

    // Player 1 paddle collision
    if (ballCenterX <= player1.current.x + player1.current.width &&
        ballCenterX >= player1.current.x &&
        ballCenterY >= player1.current.y &&
        ballCenterY <= player1.current.y + player1.current.height) {
      ball.current.dx = Math.abs(ball.current.dx);
      ball.current.dy += (ballCenterY - (player1.current.y + player1.current.height / 2)) * 0.1;
      ball.current.speed += 0.2;
    }

    // Player 2 paddle collision
    if (ballCenterX >= player2.current.x &&
        ballCenterX <= player2.current.x + player2.current.width &&
        ballCenterY >= player2.current.y &&
        ballCenterY <= player2.current.y + player2.current.height) {
      ball.current.dx = -Math.abs(ball.current.dx);
      ball.current.dy += (ballCenterY - (player2.current.y + player2.current.height / 2)) * 0.1;
      ball.current.speed += 0.2;
    }

    // Scoring
    if (ball.current.x < 0) {
      setPlayer2Score(prev => {
        const newScore = prev + 1;
        if (newScore >= WINNING_SCORE) {
          setWinner('Player 2');
          setGameState('gameOver');
        }
        return newScore;
      });
      resetBall();
    } else if (ball.current.x > CANVAS_WIDTH) {
      setPlayer1Score(prev => {
        const newScore = prev + 1;
        if (newScore >= WINNING_SCORE) {
          setWinner('Player 1');
          setGameState('gameOver');
        }
        return newScore;
      });
      resetBall();
    }
  }, [gameState, resetBall]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw center line
    ctx.strokeStyle = '#7C3626';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = '#7C3626';
    ctx.fillRect(player1.current.x, player1.current.y, player1.current.width, player1.current.height);
    ctx.fillRect(player2.current.x, player2.current.y, player2.current.width, player2.current.height);

    // Draw ball
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(ball.current.x, ball.current.y, BALL_SIZE, BALL_SIZE);

    // Draw scores
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(player1Score.toString(), CANVAS_WIDTH / 4, 60);
    ctx.fillText(player2Score.toString(), (3 * CANVAS_WIDTH) / 4, 60);
  }, [player1Score, player2Score]);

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
    setPlayer1Score(0);
    setPlayer2Score(0);
    setWinner('');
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
          <h1 className="text-4xl font-bold text-white mb-2">Pong</h1>
          <p className="text-gray-300">Classic two-player paddle game. First to {WINNING_SCORE} wins!</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg"
              data-testid="canvas-pong-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <div className="flex justify-between text-xl font-mono">
                  <span className="text-blue-400" data-testid="text-player1-score">P1: {player1Score}</span>
                  <span className="text-red-400" data-testid="text-player2-score">P2: {player2Score}</span>
                </div>
              </div>

              <div className="space-y-2">
                {gameState === 'paused' && player1Score === 0 && player2Score === 0 && (
                  <Button 
                    onClick={startGame} 
                    className="w-full bg-brown hover:bg-brown/80"
                    data-testid="button-start-game"
                  >
                    Start Game
                  </Button>
                )}
                
                {gameState === 'paused' && (player1Score > 0 || player2Score > 0) && (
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
                    <p className="text-yellow-400 font-bold text-center text-lg" data-testid="text-winner">
                      {winner} Wins!
                    </p>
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
                <div className="space-y-2">
                  <div>
                    <strong className="text-blue-400">Player 1:</strong>
                    <div>W/S - Move paddle</div>
                  </div>
                  <div>
                    <strong className="text-red-400">Player 2:</strong>
                    <div>↑/↓ - Move paddle</div>
                  </div>
                  <div className="pt-2">
                    <div>Space: Pause</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}