import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../ui/button";
import DifficultySelector, { Difficulty } from "./DifficultySelector";
import HighScoresDisplay from "./HighScoresDisplay";
import SoundToggle from "./SoundToggle";
import { useGameAudio } from "@/hooks/useGameAudio";
import { useHighScores } from "@/hooks/useHighScores";

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 12;
const BALL_RADIUS = 8;
const BRICK_ROWS = 6;
const BRICK_COLS = 8;
const BRICK_WIDTH = 45;
const BRICK_HEIGHT = 18;
const BRICK_PADDING = 4;
const BRICK_OFFSET_TOP = 50;
const BRICK_OFFSET_LEFT = 12;

interface Brick {
  x: number;
  y: number;
  alive: boolean;
  color: string;
  points: number;
}

const difficultySettings = {
  easy: { ballSpeed: 4, paddleWidth: 100, lives: 5 },
  medium: { ballSpeed: 5, paddleWidth: 80, lives: 3 },
  hard: { ballSpeed: 7, paddleWidth: 60, lives: 2 },
};

const BRICK_COLORS = ['#ff0055', '#ff8800', '#ffff00', '#00ff88', '#00d4ff', '#ff00ff'];

const BreakoutGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMuted, toggleMute, playSound } = useGameAudio();
  const { scores, addScore, isHighScore } = useHighScores('breakout');
  
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showScores, setShowScores] = useState(false);
  
  const [paddle, setPaddle] = useState({ x: CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2 });
  const [ball, setBall] = useState({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 60, dx: 3, dy: -4 });
  const [bricks, setBricks] = useState<Brick[]>([]);
  const [ballLaunched, setBallLaunched] = useState(false);
  
  const keysRef = useRef<Set<string>>(new Set());

  const createBricks = useCallback((currentLevel: number) => {
    const newBricks: Brick[] = [];
    const extraRows = Math.min(currentLevel - 1, 2);
    const rowCount = Math.min(BRICK_ROWS + extraRows, 8);
    
    for (let row = 0; row < rowCount; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        newBricks.push({
          x: BRICK_OFFSET_LEFT + col * (BRICK_WIDTH + BRICK_PADDING),
          y: BRICK_OFFSET_TOP + row * (BRICK_HEIGHT + BRICK_PADDING),
          alive: true,
          color: BRICK_COLORS[row % BRICK_COLORS.length],
          points: (rowCount - row) * 10,
        });
      }
    }
    return newBricks;
  }, []);

  const initGame = useCallback((startLevel = 1) => {
    const settings = difficultySettings[difficulty];
    setBricks(createBricks(startLevel));
    setPaddle({ x: CANVAS_WIDTH / 2 - settings.paddleWidth / 2 });
    setBall({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 60, dx: settings.ballSpeed * 0.6, dy: -settings.ballSpeed });
    setScore(0);
    setLives(settings.lives);
    setLevel(startLevel);
    setGameOver(false);
    setGameStarted(true);
    setBallLaunched(false);
    setShowScores(false);
  }, [difficulty, createBricks]);

  const nextLevel = useCallback(() => {
    const newLevel = level + 1;
    const settings = difficultySettings[difficulty];
    const speedIncrease = 1 + (newLevel - 1) * 0.15;
    
    setBricks(createBricks(newLevel));
    setPaddle({ x: CANVAS_WIDTH / 2 - settings.paddleWidth / 2 });
    setBall({ 
      x: CANVAS_WIDTH / 2, 
      y: CANVAS_HEIGHT - 60, 
      dx: settings.ballSpeed * 0.6 * speedIncrease, 
      dy: -settings.ballSpeed * speedIncrease 
    });
    setLevel(newLevel);
    setBallLaunched(false);
    playSound('levelUp');
  }, [level, difficulty, createBricks, playSound]);

  const resetBall = useCallback(() => {
    const settings = difficultySettings[difficulty];
    setPaddle({ x: CANVAS_WIDTH / 2 - settings.paddleWidth / 2 });
    setBall({ x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 60, dx: settings.ballSpeed * 0.6, dy: -settings.ballSpeed });
    setBallLaunched(false);
  }, [difficulty]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (e.key === ' ' && !ballLaunched && gameStarted && !gameOver) {
        e.preventDefault();
        setBallLaunched(true);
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
  }, [ballLaunched, gameStarted, gameOver]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const settings = difficultySettings[difficulty];
    const paddleWidth = settings.paddleWidth;

    const gameLoop = setInterval(() => {
      // Paddle movement
      setPaddle(prev => {
        let newX = prev.x;
        if (keysRef.current.has('ArrowLeft')) newX -= 8;
        if (keysRef.current.has('ArrowRight')) newX += 8;
        newX = Math.max(0, Math.min(CANVAS_WIDTH - paddleWidth, newX));
        return { x: newX };
      });

      if (!ballLaunched) {
        setBall(prev => ({ ...prev, x: paddle.x + paddleWidth / 2 }));
        return;
      }

      setBall(prev => {
        let newX = prev.x + prev.dx;
        let newY = prev.y + prev.dy;
        let newDx = prev.dx;
        let newDy = prev.dy;

        // Wall collisions
        if (newX <= BALL_RADIUS || newX >= CANVAS_WIDTH - BALL_RADIUS) {
          newDx = -newDx;
          newX = newX <= BALL_RADIUS ? BALL_RADIUS : CANVAS_WIDTH - BALL_RADIUS;
          playSound('hit');
        }
        if (newY <= BALL_RADIUS) {
          newDy = -newDy;
          newY = BALL_RADIUS;
          playSound('hit');
        }

        // Paddle collision
        if (
          newY + BALL_RADIUS >= CANVAS_HEIGHT - PADDLE_HEIGHT - 20 &&
          newY - BALL_RADIUS <= CANVAS_HEIGHT - 20 &&
          newX >= paddle.x &&
          newX <= paddle.x + paddleWidth &&
          newDy > 0
        ) {
          newDy = -Math.abs(newDy);
          // Add angle based on hit position
          const hitPos = (newX - paddle.x) / paddleWidth;
          newDx = (hitPos - 0.5) * 8;
          playSound('hit');
        }

        // Ball lost
        if (newY > CANVAS_HEIGHT) {
          playSound('explosion');
          setLives(prev => {
            const newLives = prev - 1;
            if (newLives <= 0) {
              setGameOver(true);
              playSound('gameOver');
              setTimeout(() => {
                addScore(score, difficulty, level);
                setShowScores(true);
              }, 500);
            } else {
              resetBall();
            }
            return newLives;
          });
          return prev;
        }

        return { x: newX, y: newY, dx: newDx, dy: newDy };
      });

      // Brick collisions
      setBricks(prev => {
        let hitBrick = false;
        const newBricks = prev.map(brick => {
          if (!brick.alive) return brick;
          
          if (
            ball.x + BALL_RADIUS > brick.x &&
            ball.x - BALL_RADIUS < brick.x + BRICK_WIDTH &&
            ball.y + BALL_RADIUS > brick.y &&
            ball.y - BALL_RADIUS < brick.y + BRICK_HEIGHT
          ) {
            hitBrick = true;
            setScore(s => s + brick.points);
            playSound('explosion');
            return { ...brick, alive: false };
          }
          return brick;
        });

        if (hitBrick) {
          setBall(prev => ({ ...prev, dy: -prev.dy }));
        }

        // Check win condition
        if (newBricks.every(b => !b.alive)) {
          setTimeout(() => nextLevel(), 500);
        }

        return newBricks;
      });
    }, 16);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, ballLaunched, paddle, ball, difficulty, playSound, addScore, resetBall, nextLevel, score, level]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const settings = difficultySettings[difficulty];
    const paddleWidth = settings.paddleWidth;

    // Clear
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Bricks
    bricks.forEach(brick => {
      if (!brick.alive) return;
      
      const gradient = ctx.createLinearGradient(brick.x, brick.y, brick.x, brick.y + BRICK_HEIGHT);
      gradient.addColorStop(0, brick.color);
      gradient.addColorStop(1, brick.color + '88');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
      
      ctx.strokeStyle = '#ffffff40';
      ctx.strokeRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);
    });

    // Paddle
    const paddleGradient = ctx.createLinearGradient(paddle.x, CANVAS_HEIGHT - PADDLE_HEIGHT - 20, paddle.x, CANVAS_HEIGHT - 20);
    paddleGradient.addColorStop(0, '#00d4ff');
    paddleGradient.addColorStop(1, '#0088cc');
    ctx.fillStyle = paddleGradient;
    ctx.fillRect(paddle.x, CANVAS_HEIGHT - PADDLE_HEIGHT - 20, paddleWidth, PADDLE_HEIGHT);

    // Ball
    const ballGradient = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, BALL_RADIUS);
    ballGradient.addColorStop(0, '#ffffff');
    ballGradient.addColorStop(1, '#00d4ff');
    ctx.fillStyle = ballGradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    // Ball trail effect
    ctx.fillStyle = '#00d4ff20';
    ctx.beginPath();
    ctx.arc(ball.x - ball.dx, ball.y - ball.dy, BALL_RADIUS * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }, [paddle, ball, bricks, difficulty]);

  const movePaddle = (dir: number) => {
    const settings = difficultySettings[difficulty];
    setPaddle(prev => ({
      x: Math.max(0, Math.min(CANVAS_WIDTH - settings.paddleWidth, prev.x + dir * 30))
    }));
  };

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <h3 className="font-arcade text-lg neon-text-cyan">BREAKOUT</h3>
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
        
        {!ballLaunched && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-arcade text-xs text-neon-cyan animate-pulse">PRESS SPACE TO LAUNCH</span>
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
        Arrow keys to move, Space to launch ball
      </p>

      {/* Mobile controls */}
      <div className="md:hidden flex items-center gap-4">
        <Button variant="arcade" size="lg" onClick={() => movePaddle(-1)}>←</Button>
        <Button 
          variant="arcadeMagenta" 
          size="lg" 
          onClick={() => !ballLaunched && setBallLaunched(true)}
          disabled={ballLaunched}
        >
          LAUNCH
        </Button>
        <Button variant="arcade" size="lg" onClick={() => movePaddle(1)}>→</Button>
      </div>
    </div>
  );
};

export default BreakoutGame;
