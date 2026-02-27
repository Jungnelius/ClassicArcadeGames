import { Play } from "lucide-react";
import { Button } from "./ui/button";

interface GameCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  accentColor: 'cyan' | 'magenta' | 'yellow' | 'green';
  onPlay: () => void;
}

const colorClasses = {
  cyan: {
    border: 'hover:border-neon-cyan',
    shadow: 'hover:shadow-[0_0_30px_hsl(180_100%_50%/0.3)]',
    icon: 'text-neon-cyan',
    glow: 'bg-neon-cyan/10',
  },
  magenta: {
    border: 'hover:border-neon-magenta',
    shadow: 'hover:shadow-[0_0_30px_hsl(300_100%_60%/0.3)]',
    icon: 'text-neon-magenta',
    glow: 'bg-neon-magenta/10',
  },
  yellow: {
    border: 'hover:border-neon-yellow',
    shadow: 'hover:shadow-[0_0_30px_hsl(50_100%_50%/0.3)]',
    icon: 'text-neon-yellow',
    glow: 'bg-neon-yellow/10',
  },
  green: {
    border: 'hover:border-neon-green',
    shadow: 'hover:shadow-[0_0_30px_hsl(120_100%_45%/0.3)]',
    icon: 'text-neon-green',
    glow: 'bg-neon-green/10',
  },
};

const GameCard = ({ title, description, icon, accentColor, onPlay }: GameCardProps) => {
  const colors = colorClasses[accentColor];

  return (
    <div className={`game-card group p-6 ${colors.border} ${colors.shadow}`}>
      {/* Icon */}
      <div className={`w-16 h-16 rounded-lg ${colors.glow} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
        <div className={colors.icon}>
          {icon}
        </div>
      </div>

      {/* Content */}
      <h3 className="font-arcade text-sm text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm mb-6">{description}</p>

      {/* Play button */}
      <Button 
        variant="arcade" 
        size="sm" 
        className="w-full"
        onClick={onPlay}
      >
        <Play className="w-4 h-4" />
        PLAY
      </Button>
    </div>
  );
};

export default GameCard;
