import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../ui/button";
import DifficultySelector, { Difficulty } from "./DifficultySelector";
import HighScoresDisplay from "./HighScoresDisplay";
import SoundToggle from "./SoundToggle";
import { useGameAudio } from "@/hooks/useGameAudio";
import { useHighScores } from "@/hooks/useHighScores";

const CELL_SIZE = 20;
const GRID_SIZE = 20;
const CANVAS_SIZE = CELL_SIZE * GRID_SIZE;

interface Position {
  x: number;
  y: number;
}

const difficultySettings = {
  easy: { speed: 150, growthRate: 1, obstacleCount: 0 },
  medium: { speed: 100, growthRate: 1, obstacleCount: 3 },
  hard: { speed: 70, growthRate: 2, obstacleCount: 6 },
};

const SnakeGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMuted, toggleMute, playSound } = useGameAudio();
  const { scores, addScore, isHighScore } = useHighScores('snake');
  
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 10 });
  const [direction, setDirection] = useState<Position>({ x: 1, y: 0 });
  const [obstacles, setObstacles] = useState<Position[]>([]);
  const [showScores, setShowScores] = useState(false);
  const directionRef = useRef(direction);

  const generateFood = useCallback((currentSnake: Position[], currentObstacles: Position[]) => {
    let newFood: Position;
    const occupied = new Set([
      ...currentSnake.map(s => `${s.x},${s.y}`),
      ...currentObstacles.map(o => `${o.x},${o.y}`),
    ]);
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (occupied.has(`${newFood.x},${newFood.y}`));
    return newFood;
  }, []);

  const generateObstacles = useCallback((count: number, currentSnake: Position[]) => {
    const obs: Position[] = [];
    const occupied = new Set(currentSnake.map(s => `${s.x},${s.y}`));
    
    while (obs.length < count) {
      const pos = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const key = `${pos.x},${pos.y}`;
      if (!occupied.has(key) && Math.abs(pos.x - 10) + Math.abs(pos.y - 10) > 5) {
        obs.push(pos);
        occupied.add(key);
      }
    }
    return obs;
  }, []);

  const initGame = useCallback((startLevel = 1) => {
    const initialSnake = [{ x: 10, y: 10 }];
    const settings = difficultySettings[difficulty];
    const obs = generateObstacles(settings.obstacleCount + (startLevel - 1) * 2, initialSnake);
    
    setSnake(initialSnake);
    setDirection({ x: 1, y: 0 });
    directionRef.current = { x: 1, y: 0 };
    setObstacles(obs);
    setFood(generateFood(initialSnake, obs));
    setScore(0);
    setLevel(startLevel);
    setGameOver(false);
    setGameStarted(true);
    setShowScores(false);
  }, [difficulty, generateFood, generateObstacles]);

  const nextLevel = useCallback(() => {
    const newLevel = level + 1;
    const settings = difficultySettings[difficulty];
    const initialSnake = [{ x: 10, y: 10 }];
    const obs = generateObstacles(settings.obstacleCount + (newLevel - 1) * 2, initialSnake);
    
    setSnake(initialSnake);
    setDirection({ x: 1, y: 0 });
    directionRef.current = { x: 1, y: 0 };
    setObstacles(obs);
    setFood(generateFood(initialSnake, obs));
    setLevel(newLevel);
    playSound('levelUp');
  }, [level, difficulty, generateFood, generateObstacles, playSound]);

  useEffect(() => {
    if (!gameStarted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      const currentDir = directionRef.current;
      let newDir = currentDir;
      
      switch (e.key) {
        case 'ArrowUp':
          if (currentDir.y !== 1) newDir = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
          if (currentDir.y !== -1) newDir = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
          if (currentDir.x !== 1) newDir = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
          if (currentDir.x !== -1) newDir = { x: 1, y: 0 };
          break;
      }
      
      if (newDir !== currentDir) {
        directionRef.current = newDir;
        setDirection(newDir);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, gameStarted]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const settings = difficultySettings[difficulty];
    const levelSpeedBonus = Math.max(0, (level - 1) * 10);
    const speed = Math.max(30, settings.speed - levelSpeedBonus);

    const gameLoop = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const dir = directionRef.current;
        const newHead = {
          x: (head.x + dir.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + dir.y + GRID_SIZE) % GRID_SIZE,
        };

        // Check collision with self
        if (prevSnake.some(s => s.x === newHead.x && s.y === newHead.y)) {
          setGameOver(true);
          playSound('gameOver');
          const finalScore = score;
          setTimeout(() => {
            addScore(finalScore, difficulty, level);
            setShowScores(true);
          }, 500);
          return prevSnake;
        }

        // Check collision with obstacles
        if (obstacles.some(o => o.x === newHead.x && o.y === newHead.y)) {
          setGameOver(true);
          playSound('gameOver');
          const finalScore = score;
          setTimeout(() => {
            addScore(finalScore, difficulty, level);
            setShowScores(true);
          }, 500);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          playSound('eat');
          const pointsGained = 10 * level * settings.growthRate;
          setScore(prev => {
            const newScore = prev + pointsGained;
            // Level up every 100 points
            if (newScore >= level * 100) {
              setTimeout(() => nextLevel(), 100);
            }
            return newScore;
          });
          setFood(generateFood(newSnake, obstacles));
          
          // Grow extra on hard mode
          if (difficulty === 'hard') {
            return newSnake;
          }
          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    }, speed);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, difficulty, level, food, obstacles, score, generateFood, playSound, addScore, nextLevel]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Grid
    ctx.strokeStyle = '#1a1a2e';
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Obstacles
    obstacles.forEach(obs => {
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(obs.x * CELL_SIZE + 2, obs.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
    });

    // Food
    ctx.fillStyle = '#ff0088';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2 - 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Snake
    snake.forEach((segment, index) => {
      const gradient = ctx.createLinearGradient(
        segment.x * CELL_SIZE,
        segment.y * CELL_SIZE,
        segment.x * CELL_SIZE + CELL_SIZE,
        segment.y * CELL_SIZE + CELL_SIZE
      );
      
      if (index === 0) {
        gradient.addColorStop(0, '#00ff88');
        gradient.addColorStop(1, '#00cc66');
      } else {
        const brightness = Math.max(0.4, 1 - index * 0.05);
        gradient.addColorStop(0, `rgba(0, 255, 136, ${brightness})`);
        gradient.addColorStop(1, `rgba(0, 204, 102, ${brightness})`);
      }
      
      ctx.fillStyle = gradient;
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      );

      // Eyes on head
      if (index === 0) {
        ctx.fillStyle = '#fff';
        const eyeSize = 3;
        const eyeOffset = 4;
        ctx.beginPath();
        ctx.arc(
          segment.x * CELL_SIZE + CELL_SIZE / 2 - eyeOffset,
          segment.y * CELL_SIZE + CELL_SIZE / 2,
          eyeSize,
          0,
          Math.PI * 2
        );
        ctx.arc(
          segment.x * CELL_SIZE + CELL_SIZE / 2 + eyeOffset,
          segment.y * CELL_SIZE + CELL_SIZE / 2,
          eyeSize,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });
  }, [snake, food, obstacles]);

  const handleDirectionButton = (dir: Position) => {
    const currentDir = directionRef.current;
    if (dir.x !== -currentDir.x || dir.y !== -currentDir.y) {
      directionRef.current = dir;
      setDirection(dir);
      playSound('move');
    }
  };

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <h3 className="font-arcade text-lg neon-text-green">SNAKE</h3>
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
          <span className="text-neon-magenta">LEVEL: <span className="text-neon-green">{level}</span></span>
        </div>
        <SoundToggle isMuted={isMuted} onToggle={toggleMute} />
      </div>
      
      <div className="relative neon-border p-2 scanlines">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block"
        />
        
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
        Use arrow keys to move
      </p>

      {/* Mobile controls */}
      <div className="md:hidden grid grid-cols-3 gap-2 w-32">
        <div />
        <Button variant="arcade" size="sm" onClick={() => handleDirectionButton({ x: 0, y: -1 })}>↑</Button>
        <div />
        <Button variant="arcade" size="sm" onClick={() => handleDirectionButton({ x: -1, y: 0 })}>←</Button>
        <Button variant="arcade" size="sm" onClick={() => handleDirectionButton({ x: 0, y: 1 })}>↓</Button>
        <Button variant="arcade" size="sm" onClick={() => handleDirectionButton({ x: 1, y: 0 })}>→</Button>
      </div>
    </div>
  );
};

export default SnakeGame;
