import { useState, useCallback, useEffect } from 'react';

interface HighScore {
  score: number;
  date: string;
  difficulty: string;
  level: number;
}

type GameId = 'pacman' | 'invaders' | 'snake' | 'breakout';

const STORAGE_KEY = 'arcadeHighScores';
const MAX_SCORES = 10;

const getStoredScores = (): Record<GameId, HighScore[]> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Failed to load high scores:', e);
  }
  return { pacman: [], invaders: [], snake: [], breakout: [] };
};

const saveScores = (scores: Record<GameId, HighScore[]>) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (e) {
    console.warn('Failed to save high scores:', e);
  }
};

export const useHighScores = (gameId: GameId) => {
  const [scores, setScores] = useState<HighScore[]>([]);

  useEffect(() => {
    const allScores = getStoredScores();
    setScores(allScores[gameId] || []);
  }, [gameId]);

  const addScore = useCallback((score: number, difficulty: string, level: number) => {
    const newScore: HighScore = {
      score,
      date: new Date().toLocaleDateString(),
      difficulty,
      level,
    };

    const allScores = getStoredScores();
    const gameScores = [...(allScores[gameId] || []), newScore]
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_SCORES);

    allScores[gameId] = gameScores;
    saveScores(allScores);
    setScores(gameScores);

    return gameScores.findIndex(s => s.score === score && s.date === newScore.date) + 1;
  }, [gameId]);

  const isHighScore = useCallback((score: number) => {
    if (scores.length < MAX_SCORES) return true;
    return score > (scores[scores.length - 1]?.score || 0);
  }, [scores]);

  return { scores, addScore, isHighScore };
};

export default useHighScores;
