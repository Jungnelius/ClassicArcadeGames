import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "../ui/button";
import DifficultySelector, { Difficulty } from "./DifficultySelector";
import HighScoresDisplay from "./HighScoresDisplay";
import SoundToggle from "./SoundToggle";
import { useGameAudio } from "@/hooks/useGameAudio";
import { useHighScores } from "@/hooks/useHighScores";

const CELL_SIZE = 20;
const GRID_WIDTH = 19;
const GRID_HEIGHT = 21;

const MAZE = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1],
  [1,1,1,1,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1],
  [1,1,1,1,0,1,0,1,1,2,1,1,0,1,0,1,1,1,1],
  [0,0,0,0,0,0,0,1,2,2,2,1,0,0,0,0,0,0,0],
  [1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1],
  [1,1,1,1,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1],
  [1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

interface Position {
  x: number;
  y: number;
}

interface Ghost {
  pos: Position;
  color: string;
  direction: Position;
}

const difficultySettings = {
  easy: { speed: 250, ghostSpeed: 300, ghostCount: 2, chaseChance: 0.05 },
  medium: { speed: 200, ghostSpeed: 200, ghostCount: 3, chaseChance: 0.1 },
  hard: { speed: 150, ghostSpeed: 150, ghostCount: 4, chaseChance: 0.2 },
};

const PacmanGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isMuted, toggleMute, playSound } = useGameAudio();
  const { scores, addScore, isHighScore } = useHighScores('pacman');
  
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showScores, setShowScores] = useState(false);
  
  const [pacman, setPacman] = useState<Position>({ x: 9, y: 15 });
  const [direction, setDirection] = useState<Position>({ x: 0, y: 0 });
  const [dots, setDots] = useState<boolean[][]>([]);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [mouthOpen, setMouthOpen] = useState(true);

  const createGhosts = useCallback((count: number) => {
    const ghostColors = ['#ff0000', '#00ffff', '#ffb8ff', '#ffaa00'];
    const positions = [
      { x: 8, y: 9 }, { x: 9, y: 9 }, { x: 10, y: 9 }, { x: 9, y: 8 }
    ];
    return positions.slice(0, count).map((pos, i) => ({
      pos,
      color: ghostColors[i],
      direction: { x: i % 2 === 0 ? 1 : -1, y: 0 },
    }));
  }, []);

  const initGame = useCallback((startLevel = 1) => {
    const initialDots: boolean[][] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      initialDots[y] = [];
      for (let x = 0; x < GRID_WIDTH; x++) {
        initialDots[y][x] = MAZE[y][x] === 0;
      }
    }
    setDots(initialDots);
    setPacman({ x: 9, y: 15 });
    setDirection({ x: 0, y: 0 });
    setScore(0);
    setLevel(startLevel);
    setGameOver(false);
    setGameWon(false);
    setGameStarted(true);
    setShowScores(false);
    
    const settings = difficultySettings[difficulty];
    const ghostCount = Math.min(settings.ghostCount + Math.floor((startLevel - 1) / 2), 4);
    setGhosts(createGhosts(ghostCount));
  }, [difficulty, createGhosts]);

  const nextLevel = useCallback(() => {
    const newLevel = level + 1;
    const initialDots: boolean[][] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      initialDots[y] = [];
      for (let x = 0; x < GRID_WIDTH; x++) {
        initialDots[y][x] = MAZE[y][x] === 0;
      }
    }
    setDots(initialDots);
    setPacman({ x: 9, y: 15 });
    setDirection({ x: 0, y: 0 });
    setLevel(newLevel);
    setGameWon(false);
    
    const settings = difficultySettings[difficulty];
    const ghostCount = Math.min(settings.ghostCount + Math.floor((newLevel - 1) / 2), 4);
    setGhosts(createGhosts(ghostCount));
    playSound('levelUp');
  }, [level, difficulty, createGhosts, playSound]);

  useEffect(() => {
    if (!gameStarted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver || gameWon) return;
      
      switch (e.key) {
        case 'ArrowUp':
          setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, gameWon, gameStarted]);

  useEffect(() => {
    if (!gameStarted || gameOver || gameWon) return;

    const settings = difficultySettings[difficulty];
    const levelSpeedBonus = Math.max(0, (level - 1) * 15);
    const speed = Math.max(80, settings.speed - levelSpeedBonus);

    const gameLoop = setInterval(() => {
      setMouthOpen(prev => !prev);

      setPacman(prev => {
        const newX = prev.x + direction.x;
        const newY = prev.y + direction.y;

        // Handle tunnel
        if (newX < 0) return { x: GRID_WIDTH - 1, y: prev.y };
        if (newX >= GRID_WIDTH) return { x: 0, y: prev.y };

        if (newY >= 0 && newY < GRID_HEIGHT && MAZE[newY][newX] !== 1) {
          return { x: newX, y: newY };
        }
        return prev;
      });

      // Move ghosts
      setGhosts(prev => prev.map(ghost => {
        const chaseChance = settings.chaseChance + (level - 1) * 0.02;
        
        const possibleDirections = [
          { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }
        ].filter(dir => {
          const newX = ghost.pos.x + dir.x;
          const newY = ghost.pos.y + dir.y;
          return newX >= 0 && newX < GRID_WIDTH && newY >= 0 && newY < GRID_HEIGHT && MAZE[newY][newX] !== 1;
        });

        let newDir = ghost.direction;
        const newX = ghost.pos.x + ghost.direction.x;
        const newY = ghost.pos.y + ghost.direction.y;

        if (newX < 0 || newX >= GRID_WIDTH || newY < 0 || newY >= GRID_HEIGHT || MAZE[newY][newX] === 1) {
          if (possibleDirections.length > 0) {
            // Smart chase behavior
            if (Math.random() < chaseChance) {
              possibleDirections.sort((a, b) => {
                const distA = Math.abs(ghost.pos.x + a.x - pacman.x) + Math.abs(ghost.pos.y + a.y - pacman.y);
                const distB = Math.abs(ghost.pos.x + b.x - pacman.x) + Math.abs(ghost.pos.y + b.y - pacman.y);
                return distA - distB;
              });
              newDir = possibleDirections[0];
            } else {
              newDir = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
            }
          }
        } else if (Math.random() < 0.1 && possibleDirections.length > 1) {
          if (Math.random() < chaseChance) {
            possibleDirections.sort((a, b) => {
              const distA = Math.abs(ghost.pos.x + a.x - pacman.x) + Math.abs(ghost.pos.y + a.y - pacman.y);
              const distB = Math.abs(ghost.pos.x + b.x - pacman.x) + Math.abs(ghost.pos.y + b.y - pacman.y);
              return distA - distB;
            });
            newDir = possibleDirections[0];
          } else {
            newDir = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
          }
        }

        const finalX = ghost.pos.x + newDir.x;
        const finalY = ghost.pos.y + newDir.y;

        if (finalX >= 0 && finalX < GRID_WIDTH && finalY >= 0 && finalY < GRID_HEIGHT && MAZE[finalY][finalX] !== 1) {
          return { ...ghost, pos: { x: finalX, y: finalY }, direction: newDir };
        }
        return ghost;
      }));
    }, speed);

    return () => clearInterval(gameLoop);
  }, [direction, gameOver, gameWon, gameStarted, difficulty, level, pacman]);

  // Check collisions and dots
  useEffect(() => {
    if (!gameStarted) return;

    // Check ghost collision
    for (const ghost of ghosts) {
      if (ghost.pos.x === pacman.x && ghost.pos.y === pacman.y) {
        setGameOver(true);
        playSound('gameOver');
        setTimeout(() => {
          addScore(score, difficulty, level);
          setShowScores(true);
        }, 500);
        return;
      }
    }

    // Collect dots
    if (dots[pacman.y]?.[pacman.x]) {
      setDots(prev => {
        const newDots = prev.map(row => [...row]);
        newDots[pacman.y][pacman.x] = false;
        return newDots;
      });
      setScore(prev => prev + 10 * level);
      playSound('eat');
    }

    // Check win condition
    const remainingDots = dots.flat().filter(Boolean).length;
    if (remainingDots === 0 && dots.length > 0) {
      setGameWon(true);
      setTimeout(() => nextLevel(), 1500);
    }
  }, [pacman, ghosts, dots, gameStarted, playSound, addScore, score, difficulty, level, nextLevel]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw maze
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        if (MAZE[y][x] === 1) {
          ctx.fillStyle = '#1a1a2e';
          ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
          ctx.strokeStyle = '#00d4ff';
          ctx.lineWidth = 1;
          ctx.strokeRect(x * CELL_SIZE + 1, y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
        }
      }
    }

    // Draw dots
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        if (dots[y]?.[x]) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x * CELL_SIZE + CELL_SIZE / 2, y * CELL_SIZE + CELL_SIZE / 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Pacman
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    const pacX = pacman.x * CELL_SIZE + CELL_SIZE / 2;
    const pacY = pacman.y * CELL_SIZE + CELL_SIZE / 2;
    const startAngle = mouthOpen ? 0.25 : 0.1;
    const endAngle = mouthOpen ? 1.75 : 1.9;
    
    let rotation = 0;
    if (direction.x === 1) rotation = 0;
    else if (direction.x === -1) rotation = Math.PI;
    else if (direction.y === 1) rotation = Math.PI / 2;
    else if (direction.y === -1) rotation = -Math.PI / 2;

    ctx.arc(pacX, pacY, CELL_SIZE / 2 - 2, rotation + startAngle * Math.PI, rotation + endAngle * Math.PI);
    ctx.lineTo(pacX, pacY);
    ctx.fill();

    // Draw ghosts
    ghosts.forEach(ghost => {
      const gx = ghost.pos.x * CELL_SIZE + CELL_SIZE / 2;
      const gy = ghost.pos.y * CELL_SIZE + CELL_SIZE / 2;
      
      ctx.fillStyle = ghost.color;
      ctx.beginPath();
      ctx.arc(gx, gy - 2, CELL_SIZE / 2 - 2, Math.PI, 0);
      ctx.lineTo(gx + CELL_SIZE / 2 - 2, gy + CELL_SIZE / 2 - 2);
      
      // Wavy bottom
      for (let i = 0; i < 3; i++) {
        const waveX = gx + CELL_SIZE / 2 - 2 - (i + 1) * ((CELL_SIZE - 4) / 3);
        ctx.lineTo(waveX + (CELL_SIZE - 4) / 6, gy + CELL_SIZE / 2 - 6);
        ctx.lineTo(waveX, gy + CELL_SIZE / 2 - 2);
      }
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(gx - 3, gy - 2, 3, 0, Math.PI * 2);
      ctx.arc(gx + 3, gy - 2, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#00f';
      ctx.beginPath();
      ctx.arc(gx - 2, gy - 2, 1.5, 0, Math.PI * 2);
      ctx.arc(gx + 4, gy - 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [pacman, dots, ghosts, mouthOpen, direction]);

  const handleDirectionButton = (dir: Position) => {
    if (!gameOver && !gameWon) {
      setDirection(dir);
      playSound('move');
    }
  };

  if (!gameStarted) {
    return (
      <div className="flex flex-col items-center gap-6 py-8">
        <h3 className="font-arcade text-lg neon-text-yellow">PAC-MAN</h3>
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
          width={GRID_WIDTH * CELL_SIZE}
          height={GRID_HEIGHT * CELL_SIZE}
          className="block"
        />
        
        {gameWon && (
          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-4">
            <span className="font-arcade text-xl neon-text-cyan">LEVEL COMPLETE!</span>
            <span className="font-arcade text-sm neon-text-yellow animate-pulse">NEXT LEVEL...</span>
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

export default PacmanGame;
