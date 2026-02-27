import { useState } from "react";
import GameCard from "./GameCard";
import PacmanGame from "./games/PacmanGame";
import SpaceInvadersGame from "./games/SpaceInvadersGame";
import SnakeGame from "./games/SnakeGame";
import BreakoutGame from "./games/BreakoutGame";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

const GamesSection = () => {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  const games = [
    {
      id: 'pacman',
      title: 'PAC-MAN',
      description: 'Navigate the maze, eat all the dots, and avoid the ghosts in this timeless classic.',
      icon: (
        <div className="w-10 h-10 bg-neon-yellow rounded-full" 
             style={{ clipPath: 'polygon(100% 50%, 60% 100%, 0% 100%, 0% 0%, 60% 0%)' }} />
      ),
      accentColor: 'yellow' as const,
    },
    {
      id: 'invaders',
      title: 'SPACE INVADERS',
      description: 'Defend Earth from waves of descending aliens in this legendary shooter.',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current">
          <path d="M2 12h2v2H2zm4-4h2v2H6zm0 8h2v2H6zm4-6h4v2h-4zm0 4h4v2h-4zm4-6h2v2h-2zm4 4h2v2h-2zm-4 4h2v2h-2zm4-2h2v2h-2z"/>
        </svg>
      ),
      accentColor: 'cyan' as const,
    },
    {
      id: 'snake',
      title: 'SNAKE',
      description: 'Grow your snake by eating food while avoiding walls and your own tail.',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current">
          <path d="M20 4h-4v2h4v4h2V6c0-1.1-.9-2-2-2zm-2 14H6v-4H4v4c0 1.1.9 2 2 2h12v-2zM4 8h2V6H4c0-1.1.9-2 2-2h4V2H6C4.9 2 4 2.9 4 4v4zm16 4h-2v4h-4v2h4c1.1 0 2-.9 2-2v-4z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      ),
      accentColor: 'cyan' as const,
    },
    {
      id: 'breakout',
      title: 'BREAKOUT',
      description: 'Smash bricks with your paddle and ball in this addictive arcade classic.',
      icon: (
        <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current">
          <rect x="2" y="2" width="5" height="3" rx="0.5"/>
          <rect x="9" y="2" width="5" height="3" rx="0.5"/>
          <rect x="16" y="2" width="5" height="3" rx="0.5"/>
          <rect x="2" y="7" width="5" height="3" rx="0.5"/>
          <rect x="9" y="7" width="5" height="3" rx="0.5"/>
          <rect x="16" y="7" width="5" height="3" rx="0.5"/>
          <circle cx="12" cy="16" r="2"/>
          <rect x="6" y="20" width="12" height="2" rx="1"/>
        </svg>
      ),
      accentColor: 'yellow' as const,
    },
  ];

  const getGameTitle = () => {
    const game = games.find(g => g.id === activeGame);
    return game?.title || '';
  };

  return (
    <section id="games" className="py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="font-arcade text-xs text-neon-magenta tracking-widest">
            SELECT YOUR GAME
          </span>
          <h2 className="font-arcade text-2xl md:text-3xl mt-4 neon-text-cyan">
            ARCADE CLASSICS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {games.map((game) => (
            <GameCard
              key={game.id}
              title={game.title}
              description={game.description}
              icon={game.icon}
              accentColor={game.accentColor}
              onPlay={() => setActiveGame(game.id)}
            />
          ))}
        </div>
      </div>

      {/* Game Modal */}
      <Dialog open={!!activeGame} onOpenChange={() => setActiveGame(null)}>
        <DialogContent className="max-w-4xl w-full bg-card border-border p-0 overflow-hidden max-h-[90vh] overflow-y-auto">
          <DialogHeader className="p-4 border-b border-border">
            <DialogTitle className="font-arcade text-sm neon-text-cyan">
              {getGameTitle()}
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            {activeGame === 'pacman' && <PacmanGame />}
            {activeGame === 'invaders' && <SpaceInvadersGame />}
            {activeGame === 'snake' && <SnakeGame />}
            {activeGame === 'breakout' && <BreakoutGame />}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default GamesSection;
