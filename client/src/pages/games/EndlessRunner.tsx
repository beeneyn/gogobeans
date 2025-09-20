import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityY: number;
  isJumping: boolean;
  isDucking: boolean;
}

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'cactus' | 'bird';
}

export default function EndlessRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver'>('paused');
  const [score, setScore] = useState(0);
  const [distance, setDistance] = useState(0);
  const [speed, setSpeed] = useState(5);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('endless-runner-high-score') || '0');
  });

  // Game constants
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 400;
  const GROUND_HEIGHT = 50;
  const GRAVITY = 0.8;
  const JUMP_FORCE = -15;

  // Game state
  const player = useRef<Player>({
    x: 100,
    y: CANVAS_HEIGHT - GROUND_HEIGHT - 60,
    width: 40,
    height: 60,
    velocityY: 0,
    isJumping: false,
    isDucking: false
  });
  const obstacles = useRef<Obstacle[]>([]);
  const gameLoop = useRef<NodeJS.Timeout>();
  const keys = useRef<{ [key: string]: boolean }>({});

  const createObstacle = useCallback(() => {
    const type = Math.random() > 0.7 ? 'bird' : 'cactus';
    const obstacle: Obstacle = {
      x: CANVAS_WIDTH + 100,
      y: type === 'bird' ? CANVAS_HEIGHT - GROUND_HEIGHT - 120 : CANVAS_HEIGHT - GROUND_HEIGHT - 40,
      width: type === 'bird' ? 30 : 20,
      height: type === 'bird' ? 20 : 40,
      type
    };
    return obstacle;
  }, []);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Update distance and score
    setDistance(prev => prev + 1);
    if (distance % 100 === 0) {
      setScore(prev => prev + 10);
      setSpeed(prev => Math.min(prev + 0.2, 12)); // Cap maximum speed
    }

    // Handle player input
    player.current.isDucking = keys.current['ArrowDown'] || keys.current['s'];
    
    if ((keys.current['ArrowUp'] || keys.current[' '] || keys.current['w']) && !player.current.isJumping) {
      player.current.velocityY = JUMP_FORCE;
      player.current.isJumping = true;
    }

    // Update player physics
    player.current.velocityY += GRAVITY;
    player.current.y += player.current.velocityY;

    // Adjust player height when ducking
    if (player.current.isDucking && !player.current.isJumping) {
      player.current.height = 30;
    } else {
      player.current.height = 60;
    }

    // Ground collision
    const groundY = CANVAS_HEIGHT - GROUND_HEIGHT - player.current.height;
    if (player.current.y >= groundY) {
      player.current.y = groundY;
      player.current.velocityY = 0;
      player.current.isJumping = false;
    }

    // Move obstacles
    obstacles.current = obstacles.current.filter(obstacle => {
      obstacle.x -= speed;
      return obstacle.x > -obstacle.width;
    });

    // Create new obstacles
    if (obstacles.current.length === 0 || 
        obstacles.current[obstacles.current.length - 1].x < CANVAS_WIDTH - 300) {
      obstacles.current.push(createObstacle());
    }

    // Collision detection
    for (let obstacle of obstacles.current) {
      if (player.current.x < obstacle.x + obstacle.width &&
          player.current.x + player.current.width > obstacle.x &&
          player.current.y < obstacle.y + obstacle.height &&
          player.current.y + player.current.height > obstacle.y) {
        
        setGameState('gameOver');
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('endless-runner-high-score', score.toString());
        }
        return;
      }
    }
  }, [gameState, distance, score, speed, highScore, createObstacle]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas with sky gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw clouds
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 3; i++) {
      const x = (distance * 0.5 + i * 300) % (CANVAS_WIDTH + 100) - 50;
      const y = 50 + i * 30;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.arc(x + 20, y, 25, 0, Math.PI * 2);
      ctx.arc(x + 40, y, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw ground
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, CANVAS_HEIGHT - GROUND_HEIGHT, CANVAS_WIDTH, GROUND_HEIGHT);
    
    // Draw ground pattern
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    for (let x = (distance % 50) - 50; x < CANVAS_WIDTH; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, CANVAS_HEIGHT - GROUND_HEIGHT);
      ctx.lineTo(x + 25, CANVAS_HEIGHT - GROUND_HEIGHT + 10);
      ctx.stroke();
    }

    // Draw player
    ctx.fillStyle = '#7C3626';
    if (player.current.isDucking) {
      // Draw ducking player (rectangle)
      ctx.fillRect(player.current.x, player.current.y, player.current.width, player.current.height);
    } else {
      // Draw running player (simple character)
      ctx.fillRect(player.current.x + 10, player.current.y, 20, 40); // Body
      ctx.fillRect(player.current.x + 15, player.current.y - 15, 10, 15); // Head
      // Legs
      ctx.fillRect(player.current.x + 8, player.current.y + 40, 8, 20);
      ctx.fillRect(player.current.x + 24, player.current.y + 40, 8, 20);
    }

    // Draw obstacles
    for (let obstacle of obstacles.current) {
      if (obstacle.type === 'cactus') {
        ctx.fillStyle = '#228B22';
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        // Cactus arms
        ctx.fillRect(obstacle.x - 5, obstacle.y + 10, 8, 3);
        ctx.fillRect(obstacle.x + obstacle.width - 3, obstacle.y + 15, 8, 3);
      } else {
        // Bird
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.ellipse(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height/2, 
                   obstacle.width/2, obstacle.height/2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wings
        ctx.fillStyle = '#333333';
        ctx.fillRect(obstacle.x - 5, obstacle.y + 5, 10, 2);
        ctx.fillRect(obstacle.x + obstacle.width - 5, obstacle.y + 5, 10, 2);
      }
    }

    // Draw score
    ctx.fillStyle = '#000000';
    ctx.font = '20px monospace';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.fillText(`Distance: ${Math.floor(distance / 10)}m`, 20, 55);
  }, [score, distance]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = true;
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = false;
  }, []);

  const startGame = () => {
    player.current = {
      x: 100,
      y: CANVAS_HEIGHT - GROUND_HEIGHT - 60,
      width: 40,
      height: 60,
      velocityY: 0,
      isJumping: false,
      isDucking: false
    };
    obstacles.current = [];
    setScore(0);
    setDistance(0);
    setSpeed(5);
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
          <h1 className="text-4xl font-bold text-white mb-2">Endless Runner</h1>
          <p className="text-gray-300">Jump over cacti and duck under birds! Use arrow keys or WASD.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg cursor-pointer"
              onClick={() => gameState === 'playing' && !player.current.isJumping && (player.current.velocityY = JUMP_FORCE, player.current.isJumping = true)}
              data-testid="canvas-endless-runner-game"
            />
          </Card>

          <Card className="bg-gray-900 border-gray-700 p-6 min-w-[200px]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Score</h3>
                <p className="text-2xl font-mono text-yellow-400" data-testid="text-current-score">{score}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Distance</h3>
                <p className="text-xl font-mono text-blue-400" data-testid="text-distance">{Math.floor(distance / 10)}m</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-white mb-2">Speed</h3>
                <p className="text-xl font-mono text-green-400" data-testid="text-speed">{speed.toFixed(1)}</p>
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
                  <li>↑/W/Space: Jump</li>
                  <li>↓/S: Duck</li>
                  <li>Click: Jump</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}