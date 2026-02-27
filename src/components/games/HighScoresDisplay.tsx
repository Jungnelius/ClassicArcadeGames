interface HighScore {
  score: number;
  date: string;
  difficulty: string;
  level: number;
}

interface HighScoresDisplayProps {
  scores: HighScore[];
  title?: string;
}

const HighScoresDisplay = ({ scores, title = "HIGH SCORES" }: HighScoresDisplayProps) => {
  if (scores.length === 0) {
    return (
      <div className="text-center py-4">
        <span className="font-arcade text-xs text-muted-foreground">NO SCORES YET</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm">
      <h3 className="font-arcade text-xs text-neon-cyan text-center mb-3">{title}</h3>
      <div className="space-y-1 text-xs font-mono">
        <div className="grid grid-cols-12 gap-1 text-muted-foreground font-arcade text-[8px] border-b border-border pb-1">
          <span className="col-span-1">#</span>
          <span className="col-span-4">SCORE</span>
          <span className="col-span-3">DIFF</span>
          <span className="col-span-2">LVL</span>
          <span className="col-span-2">DATE</span>
        </div>
        {scores.slice(0, 10).map((score, index) => (
          <div
            key={index}
            className={`grid grid-cols-12 gap-1 py-0.5 ${
              index === 0 ? 'text-neon-yellow' : index < 3 ? 'text-neon-cyan' : 'text-foreground'
            }`}
          >
            <span className="col-span-1 font-arcade text-[10px]">{index + 1}</span>
            <span className="col-span-4 font-arcade text-[10px]">{score.score.toLocaleString()}</span>
            <span className="col-span-3 font-arcade text-[8px] uppercase">{score.difficulty.slice(0, 3)}</span>
            <span className="col-span-2 font-arcade text-[10px]">{score.level}</span>
            <span className="col-span-2 text-[8px]">{score.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HighScoresDisplay;
