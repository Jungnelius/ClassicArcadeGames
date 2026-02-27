import { Button } from "../ui/button";

export type Difficulty = 'easy' | 'medium' | 'hard';

interface DifficultySelectorProps {
  difficulty: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

const difficultyConfig = {
  easy: { label: 'EASY', color: 'arcadeYellow' as const },
  medium: { label: 'MEDIUM', color: 'arcade' as const },
  hard: { label: 'HARD', color: 'arcadeMagenta' as const },
};

const DifficultySelector = ({ difficulty, onSelect, disabled }: DifficultySelectorProps) => {
  return (
    <div className="flex items-center gap-2">
      <span className="font-arcade text-xs text-muted-foreground">DIFFICULTY:</span>
      <div className="flex gap-1">
        {(Object.keys(difficultyConfig) as Difficulty[]).map((d) => (
          <Button
            key={d}
            variant={difficulty === d ? difficultyConfig[d].color : 'ghost'}
            size="sm"
            onClick={() => onSelect(d)}
            disabled={disabled}
            className={`font-arcade text-[10px] px-2 py-1 h-7 ${
              difficulty === d ? '' : 'opacity-50 hover:opacity-100'
            }`}
          >
            {difficultyConfig[d].label}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default DifficultySelector;
