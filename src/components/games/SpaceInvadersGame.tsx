import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../ui/button";
import DifficultySelector, { Difficulty } from "./DifficultySelector";
import HighScoresDisplay from "./HighScoresDisplay";
import SoundToggle from "./SoundToggle";
import { useGameAudio } from "@/hooks/useGameAudio";
import { useHighScores } from "@/hooks/useHighScores";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 20;
const INVADER_SIZE = 30;
const BULLET_SIZE = 4;

interface Position {
  x: number;
  y: number;
}

interface Invader extends Position {
  alive: boolean;
  row: number;
}

interface Bullet extends Position {
  active: boolean;
}

const difficultySettings = {
  easy: { invaderSpeed: 0.5, shootChance: 0.01, bulletSpeed: 3, lives: 5, rows: 3 },
  medium: { invaderSpeed: 1, shootChance: 0.02, bulletSpeed: 4, lives: 3, rows: 4 },
  hard: { invaderSpeed: 1.5, shootChance: 0.04, bulletSpeed: 5, lives: 2, rows: 5 },
};

const SpaceInvadersGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMuted, toggleMute, playSound } = useGameAudio();
  const { scores, addScore, isHighScore } = useHighScores('invaders');
  
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showScores, setShowScores] = useState(false);
  
  const [player, setPlayer] = useState<Position>({ x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 40 });
  const [invaders, setInvaders] = useState<Invader[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [enemyBullets, setEnemyBullets] = useState<Bullet[]>([]);
  const [invaderDirection, setInvaderDirection] = useState(1);
  const keysRef = useRef<Set<string>>(new Set());

  const createInvaders = useCallback((currentLevel: number) => {
    const settings = difficultySettings[difficulty];
    const rows = Math.min(settings.rows + Math.floor((currentLevel - 1) / 2), 6);
    const newInvaders: Invader[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < 8; col++) {
        newInvaders.push({
          x: 40 + col * 42,
          y: 40 + row * 40,
          alive: true,
          row,
        });
      }
    }
    return newInvaders;
  }, [difficulty]);

  const initGame = useCallback((startLevel = 1) => {
    const settings = difficultySettings[difficulty];
    setInvaders(createInvaders(startLevel));
    setPlayer({ x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 40 });
    setBullets([]);
    setEnemyBullets([]);
    setScore(0);
    setLives(settings.lives);
    setLevel(startLevel);
    setGameOver(false);
    setGameWon(false);
    setGameStarted(true);
    setInvaderDirection(1);
    setShowScores(false);
  }, [difficulty, createInvaders]);

  const nextLevel = useCallback(() => {
    const newLevel = level + 1;
    setInvaders(createInvaders(newLevel));
    setPlayer({ x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2, y: CANVAS_HEIGHT - 40 });
    setBullets([]);
    setEnemyBullets([]);
    setLevel(newLevel);
    setGameWon(false);
    setInvaderDirection(1);
    playSound('levelUp');
  }, [level, createInvaders, playSound]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (e.key === ' ' && !gameOver && !gameWon && gameStarted) {
        e.preventDefault();
        setBullets(prev => [...prev, { x: player.x + PLAYER_WIDTH / 2 - BULLET_SIZE / 2, y: player.y, active: true }]);
        playSound('shoot');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [player, gameOver, gameWon, gameStarted, playSound]);

  useEffect(() => {
    if (!gameStarted || gameOver || gameWon) return;

    const settings = difficultySettings[difficulty];
    const levelSpeedBonus = 1 + (level - 1) * 0.2;

    const gameLoop = setInterval(() => {
      // Player movement
      setPlayer(prev => {
        let newX = prev.x;
        if (keysRef.current.has('ArrowLeft')) newX -= 5;
        if (keysRef.current.has('ArrowRight')) newX += 5;
        newX = Math.max(0, Math.min(CANVAS_WIDTH - PLAYER_WIDTH, newX));
        return { ...prev, x: newX };
      });

      // Move bullets
      setBullets(prev => prev.map(b => ({ ...b, y: b.y - 8 })).filter(b => b.y > 0 && b.active));

      // Move enemy bullets
      setEnemyBullets(prev => prev.map(b => ({ ...b, y: b.y + settings.bulletSpeed * levelSpeedBonus })).filter(b => b.y < CANVAS_HEIGHT && b.active));

      // Move invaders
      setInvaders(prev => {
        const aliveInvaders = prev.filter(i => i.alive);
        if (aliveInvaders.length === 0) return prev;

        const leftmost = Math.min(...aliveInvaders.map(i => i.x));
        const rightmost = Math.max(...aliveInvaders.map(i => i.x));

        let newDirection = invaderDirection;
        let moveDown = false;

        if (rightmost >= CANVAS_WIDTH - INVADER_SIZE - 10 && invaderDirection === 1) {
          newDirection = -1;
          moveDown = true;
        } else if (leftmost <= 10 && invaderDirection === -1) {
          newDirection = 1;
          moveDown = true;
        }

        if (newDirection !== invaderDirection) {
          setInvaderDirection(newDirection);
        }

        return prev.map(i => ({
          ...i,
          x: i.x + newDirection * settings.invaderSpeed * levelSpeedBonus,
          y: moveDown ? i.y + 10 : i.y,
        }));
      });

      // Random enemy shooting
      if (Math.random() < settings.shootChance * levelSpeedBonus) {
        const aliveInvaders = invaders.filter(i => i.alive);
        if (aliveInvaders.length > 0) {
          const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
          setEnemyBullets(prev => [...prev, { x: shooter.x + INVADER_SIZE / 2, y: shooter.y + INVADER_SIZE, active: true }]);
        }
      }
    }, 50);

    return () => clearInterval(gameLoop);
  }, [invaderDirection, invaders, gameOver, gameWon, gameStarted, difficulty, level]);

  // Collision detection
  useEffect(() => {
    if (!gameStarted) return;

    // Check bullet-invader collisions
    bullets.forEach(bullet => {
      if (!bullet.active) return;
      invaders.forEach(invader => {
        if (!invader.alive) return;
        if (
          bullet.x < invader.x + INVADER_SIZE &&
          bullet.x + BULLET_SIZE > invader.x &&
          bullet.y < invader.y + INVADER_SIZE &&
          bullet.y + BULLET_SIZE > invader.y
        ) {
          invader.alive = false;
          bullet.active = false;
          const pointsGained = (4 - invader.row) * 10 * level;
          setScore(prev => prev + pointsGained);
          playSound('explosion');
        }
      });
    });

    // Check enemy bullet-player collisions
    enemyBullets.forEach(bullet => {
      if (!bullet.active) return;
      if (
        bullet.x < player.x + PLAYER_WIDTH &&
        bullet.x + BULLET_SIZE > player.x &&
        bullet.y < player.y + PLAYER_HEIGHT &&
        bullet.y + BULLET_SIZE > player.y
      ) {
        bullet.active = false;
        playSound('hit');
        setLives(prev => {
          const newLives = prev - 1;
          if (newLives <= 0) {
            setGameOver(true);
            playSound('gameOver');
            setTimeout(() => {
              addScore(score, difficulty, level);
              setShowScores(true);
            }, 500);
          }
          return newLives;
        });
      }
    });

    // Check win condition
    const aliveCount = invaders.filter(i => i.alive).length;
    if (aliveCount === 0 && invaders.length > 0) {
      setGameWon(true);
      setTimeout(() => nextLevel(), 1500);
    }

    // Check if invaders reached bottom
    const lowestInvader = Math.max(...invaders.filter(i => i.alive).map(i => i.y));
    if (lowestInvader >= CANVAS_HEIGHT - 60 && invaders.some(i => i.alive)) {
      setGameOver(true);
      playSound('gameOver');
      setTimeout(() => {
        addScore(score, difficulty, level);
        setShowScores(true);
      }, 500);
    }
  }, [bullets, enemyBullets, invaders, player, gameStarted, playSound, addScore, score, difficulty, level, nextLevel]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Stars
    ctx.fillStyle = '#ffffff20';
    for (let i = 0; i < 50; i++) {
      ctx.fillRect(
        (i * 83) % CANVAS_WIDTH,
        (i * 97) % CANVAS_HEIGHT,
        1, 1
      );
    }

    // Draw player
    ctx.fillStyle = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(player.x + PLAYER_WIDTH / 2, player.y);
    ctx.lineTo(player.x, player.y + PLAYER_HEIGHT);
    ctx.lineTo(player.x + PLAYER_WIDTH, player.y + PLAYER_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Draw invaders
    invaders.forEach(invader => {
      if (!invader.alive) return;
      
      const colors = ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#00ffff', '#ff00ff'];
      ctx.fillStyle = colors[invader.row % colors.length];
      
      // Simple invader shape
      const x = invader.x;
      const y = invader.y;
      const s = INVADER_SIZE;
      
      ctx.fillRect(x + s * 0.2, y, s * 0.6, s * 0.2);
      ctx.fillRect(x + s * 0.1, y + s * 0.2, s * 0.8, s * 0.3);
      ctx.fillRect(x, y + s * 0.5, s, s * 0.3);
      ctx.fillRect(x + s * 0.1, y + s * 0.8, s * 0.2, s * 0.2);
      ctx.fillRect(x + s * 0.7, y + s * 0.8, s * 0.2, s * 0.2);
      
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.fillRect(x + s * 0.25, y + s * 0.35, s * 0.15, s * 0.15);
      ctx.fillRect(x + s * 0.6, y + s * 0.35, s * 0.15, s * 0.15);
    });

    // Draw bullets
    ctx.fillStyle = '#00ffff';
    bullets.forEach(bullet => {
      if (bullet.active) {
        ctx.fillRect(bullet.x, bullet.y, BULLET_SIZE, BULLET_SIZE * 3);
      }
    });

    // Draw enemy bullets
    ctx.fillStyle = '#ff00ff';
    enemyBullets.forEach(bullet => {
      if (bullet.active) {
        ctx.fillRect(bullet.x, bullet.y, BULLET_SIZE, BULLET_SIZE * 2);
      }
    });
  }, [player, invaders, bullets, enemyBullets]);

  const shoot = () => {
    if (!gameOver && !gameWon && gameStarted) {
      setBullets(prev => [...prev, { x: player.x + PLAYER_WIDTH / 2 - BULLET_SIZE / 2, y: player.y, active: true }]);
      playSound('shoot');
    }
  };

  const moveLeft = () => setPlayer(p => ({ ...p, x: Math.max(0, p.x - 20) }));
  const moveRight = () => setPlayer(p => ({ ...p, x: Math.min(CANVAS_WIDTH - PLAYER_WIDTH, p.x + 20) }));

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <h3 className="font-arcade text-lg neon-text-cyan">SPACE INVADERS</h3>
        <DifficultySelector difficulty={difficulty} onSelect={setDifficulty} />
        <Button variant="arcadePlay" size="lg" onClick={() => initGame()}>
          START GAME
        </Button>
        <HighScoresDisplay scores={scores} />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center justify-between w-full max-w-sm">
        <div className="flex items-center gap-4 font-arcade text-xs">
          <span className="text-neon-cyan">SCORE: <span className="text-neon-yellow">{score}</span></span>
          <span className="text-neon-magenta">LIVES: <span className="text-neon-green">{lives}</span></span>
          <span className="text-neon-yellow">LVL: <span className="text-neon-cyan">{level}</span></span>
        </div>
        <SoundToggle isMuted={isMuted} onToggle={toggleMute} />
      </div>
      
      <div className="relative neon-border p-2 scanlines">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block"
        />
        
        {gameWon && (
          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-4">
            <span className="font-arcade text-xl neon-text-cyan">WAVE CLEARED!</span>
            <span className="font-arcade text-sm neon-text-yellow animate-pulse">NEXT WAVE...</span>
          </div>
        )}
        
        {gameOver && (
          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-4">
            <span className="font-arcade text-xl neon-text-magenta">GAME OVER</span>
            <span className="font-arcade text-sm neon-text-yellow">SCORE: {score}</span>
            <span className="font-arcade text-xs text-neon-cyan">LEVEL: {level}</span>
            {isHighScore(score) && (
              <span className="font-arcade text-xs text-neon-green animate-pulse">NEW HIGH SCORE!</span>
            )}
            <div className="flex gap-2">
              <Button variant="arcade" onClick={() => initGame()}>
                PLAY AGAIN
              </Button>
              <Button variant="ghost" onClick={() => setShowScores(!showScores)} className="font-arcade text-xs">
                {showScores ? 'HIDE' : 'SCORES'}
              </Button>
            </div>
            {showScores && <HighScoresDisplay scores={scores} />}
          </div>
        )}
      </div>

      <p className="text-muted-foreground text-sm text-center">
        Arrow keys to move, Space to shoot
      </p>

      {/* Mobile controls */}
      <div className="md:hidden flex items-center gap-4">
        <Button variant="arcade" size="lg" onClick={moveLeft}>←</Button>
        <Button variant="arcadeMagenta" size="lg" onClick={shoot}>FIRE</Button>
        <Button variant="arcade" size="lg" onClick={moveRight}>→</Button>
      </div>
    </div>
  );
};

export default SpaceInvadersGame;
