import { useEffect, useRef, useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Position {
  x: number;
  y: number;
}

interface Bullet {
  x: number;
  y: number;
  active: boolean;
}

interface Invader {
  x: number;
  y: number;
  active: boolean;
  type: number;
}

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function SpaceInvaders() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'playing' | 'paused' | 'gameOver' | 'won'>('paused');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [wave, setWave] = useState(1);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('space-invaders-high-score') || '0');
  });

  // Game constants
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 600;
  const PLAYER_WIDTH = 40;
  const PLAYER_HEIGHT = 30;
  const INVADER_WIDTH = 30;
  const INVADER_HEIGHT = 20;
  const BULLET_WIDTH = 4;
  const BULLET_HEIGHT = 10;

  // Game state
  const player = useRef<Player>({ 
    x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, 
    y: CANVAS_HEIGHT - 50, 
    width: PLAYER_WIDTH, 
    height: PLAYER_HEIGHT 
  });
  const playerBullets = useRef<Bullet[]>([]);
  const invaderBullets = useRef<Bullet[]>([]);
  const invaders = useRef<Invader[]>([]);
  const keys = useRef<{ [key: string]: boolean }>({});
  const gameLoop = useRef<NodeJS.Timeout>();
  const invaderDirection = useRef(1);
  const invaderSpeed = useRef(1);

  const createInvaders = useCallback(() => {
    const newInvaders: Invader[] = [];
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 10; col++) {
        newInvaders.push({
          x: col * 60 + 100,
          y: row * 50 + 50,
          active: true,
          type: row < 2 ? 2 : row < 4 ? 1 : 0 // Different types for different rows
        });
      }
    }
    return newInvaders;
  }, []);

  const updateGame = useCallback(() => {
    if (gameState !== 'playing') return;

    // Move player
    if (keys.current['ArrowLeft'] && player.current.x > 0) {
      player.current.x -= 5;
    }
    if (keys.current['ArrowRight'] && player.current.x < CANVAS_WIDTH - PLAYER_WIDTH) {
      player.current.x += 5;
    }

    // Move player bullets
    playerBullets.current = playerBullets.current.filter(bullet => {
      if (bullet.active) {
        bullet.y -= 8;
        if (bullet.y < 0) {
          bullet.active = false;
        }
      }
      return bullet.active;
    });

    // Move invader bullets
    invaderBullets.current = invaderBullets.current.filter(bullet => {
      if (bullet.active) {
        bullet.y += 4;
        if (bullet.y > CANVAS_HEIGHT) {
          bullet.active = false;
        }
      }
      return bullet.active;
    });

    // Move invaders
    let moveDown = false;
    const activeInvaders = invaders.current.filter(inv => inv.active);
    
    if (activeInvaders.length > 0) {
      const leftmost = Math.min(...activeInvaders.map(inv => inv.x));
      const rightmost = Math.max(...activeInvaders.map(inv => inv.x));
      
      if (rightmost >= CANVAS_WIDTH - INVADER_WIDTH || leftmost <= 0) {
        invaderDirection.current *= -1;
        moveDown = true;
      }
    }

    for (let invader of invaders.current) {
      if (invader.active) {
        invader.x += invaderDirection.current * invaderSpeed.current;
        if (moveDown) {
          invader.y += 20;
        }
      }
    }

    // Invaders shoot randomly
    if (Math.random() < 0.005) {
      const activeInvaders = invaders.current.filter(inv => inv.active);
      if (activeInvaders.length > 0) {
        const shooter = activeInvaders[Math.floor(Math.random() * activeInvaders.length)];
        invaderBullets.current.push({
          x: shooter.x + INVADER_WIDTH / 2,
          y: shooter.y + INVADER_HEIGHT,
          active: true
        });
      }
    }

    // Check bullet collisions with invaders
    for (let bullet of playerBullets.current) {
      for (let invader of invaders.current) {
        if (bullet.active && invader.active &&
            bullet.x < invader.x + INVADER_WIDTH &&
            bullet.x + BULLET_WIDTH > invader.x &&
            bullet.y < invader.y + INVADER_HEIGHT &&
            bullet.y + BULLET_HEIGHT > invader.y) {
          
          bullet.active = false;
          invader.active = false;
          setScore(prev => prev + (invader.type + 1) * 10);
        }
      }
    }

    // Check bullet collisions with player
    for (let bullet of invaderBullets.current) {
      if (bullet.active &&
          bullet.x < player.current.x + PLAYER_WIDTH &&
          bullet.x + BULLET_WIDTH > player.current.x &&
          bullet.y < player.current.y + PLAYER_HEIGHT &&
          bullet.y + BULLET_HEIGHT > player.current.y) {
        
        bullet.active = false;
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameState('gameOver');
            if (score > highScore) {
              setHighScore(score);
              localStorage.setItem('space-invaders-high-score', score.toString());
            }
          }
          return newLives;
        });
      }
    }

    // Check if invaders reached player
    for (let invader of invaders.current) {
      if (invader.active && invader.y + INVADER_HEIGHT >= player.current.y) {
        setGameState('gameOver');
        if (score > highScore) {
          setHighScore(score);
          localStorage.setItem('space-invaders-high-score', score.toString());
        }
        return;
      }
    }

    // Check if all invaders destroyed
    if (invaders.current.every(inv => !inv.active)) {
      setWave(prev => prev + 1);
      invaders.current = createInvaders();
      invaderSpeed.current += 0.5;
      playerBullets.current = [];
      invaderBullets.current = [];
    }
  }, [gameState, score, highScore, createInvaders]);

  const shoot = useCallback(() => {
    if (gameState === 'playing' && playerBullets.current.length < 3) {
      playerBullets.current.push({
        x: player.current.x + PLAYER_WIDTH / 2 - BULLET_WIDTH / 2,
        y: player.current.y,
        active: true
      });
    }
  }, [gameState]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw stars
    for (let i = 0; i < 50; i++) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.random() * CANVAS_WIDTH, Math.random() * CANVAS_HEIGHT, 1, 1);
    }

    // Draw player
    ctx.fillStyle = '#00FF00';
    ctx.fillRect(player.current.x, player.current.y, PLAYER_WIDTH, PLAYER_HEIGHT);
    
    // Draw player triangle shape
    ctx.fillStyle = '#00FF00';
    ctx.beginPath();
    ctx.moveTo(player.current.x + PLAYER_WIDTH / 2, player.current.y);
    ctx.lineTo(player.current.x, player.current.y + PLAYER_HEIGHT);
    ctx.lineTo(player.current.x + PLAYER_WIDTH, player.current.y + PLAYER_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Draw invaders
    const invaderColors = ['#FF0000', '#FF8000', '#FFFF00'];
    for (let invader of invaders.current) {
      if (invader.active) {
        ctx.fillStyle = invaderColors[invader.type];
        ctx.fillRect(invader.x, invader.y, INVADER_WIDTH, INVADER_HEIGHT);
      }
    }

    // Draw bullets
    ctx.fillStyle = '#FFFFFF';
    for (let bullet of playerBullets.current) {
      if (bullet.active) {
        ctx.fillRect(bullet.x, bullet.y, BULLET_WIDTH, BULLET_HEIGHT);
      }
    }
    
    ctx.fillStyle = '#FF0000';
    for (let bullet of invaderBullets.current) {
      if (bullet.active) {
        ctx.fillRect(bullet.x, bullet.y, BULLET_WIDTH, BULLET_HEIGHT);
      }
    }

    // Draw UI
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '20px monospace';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.fillText(`Lives: ${lives}`, 20, 55);
    ctx.fillText(`Wave: ${wave}`, CANVAS_WIDTH - 120, 30);
  }, [score, lives, wave]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = true;
    
    if (e.key === ' ') {
      e.preventDefault();
      shoot();
    }
  }, [shoot]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keys.current[e.key] = false;
  }, []);

  const startGame = () => {
    setScore(0);
    setLives(3);
    setWave(1);
    invaders.current = createInvaders();
    playerBullets.current = [];
    invaderBullets.current = [];
    invaderSpeed.current = 1;
    invaderDirection.current = 1;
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
          <h1 className="text-4xl font-bold text-white mb-2">Space Invaders</h1>
          <p className="text-gray-300">Defend Earth from the alien invasion! Use arrow keys to move and space to shoot.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
          <Card className="bg-gray-900 border-gray-700 p-6">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-600 rounded-lg"
              data-testid="canvas-space-invaders-game"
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
                <h3 className="text-xl font-bold text-white mb-2">Wave</h3>
                <p className="text-xl font-mono text-blue-400" data-testid="text-wave">{wave}</p>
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
                  <li>← → Move</li>
                  <li>Space: Shoot</li>
                </ul>
                <div className="mt-2">
                  <h4 className="font-bold mb-1">Scoring:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>Yellow: 10 points</li>
                    <li>Orange: 20 points</li>
                    <li>Red: 30 points</li>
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