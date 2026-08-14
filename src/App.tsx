import React, { useState } from 'react';
import { GameStage, Player, Difficulty } from './types';
import { HomeScreen } from './components/HomeScreen';
import { FFFScreen } from './components/FFFScreen';
import { GameScreen } from './components/GameScreen';
import { WinnerScreen } from './components/WinnerScreen';
import kbcBg from './assets/images/kbc_background_1785002404651.jpg';

export default function App() {
  const [stage, setStage] = useState<GameStage>('HOME');
  const [player, setPlayer] = useState<Player>({
    name: 'Contestant',
    difficulty: 'MEDIUM',
    score: 0,
    highestLevel: 0,
    totalWinnings: '₹0',
    totalWinningsAmount: 0,
  });

  const [finishReason, setFinishReason] = useState<'JACKPOT' | 'QUIT' | 'WRONG_ANSWER' | 'TIMEOUT'>('QUIT');
  const [correctAnswerText, setCorrectAnswerText] = useState<string | undefined>(undefined);

  // Start Direct Game
  const handleStartGame = (playerName: string, difficulty: Difficulty) => {
    setPlayer({
      name: playerName || 'Contestant',
      difficulty,
      score: 0,
      highestLevel: 0,
      totalWinnings: '₹0',
      totalWinningsAmount: 0,
    });
    setStage('GAME');
  };

  // Open Fastest Finger First
  const handleOpenFFF = () => {
    setStage('FFF');
  };

  // Win FFF -> Proceed to Game
  const handleWinFFF = () => {
    setStage('GAME');
  };

  // Finish Game (Win, Quit, Wrong Answer, Timeout)
  const handleFinishGame = (
    finalPlayer: Player,
    reason: 'JACKPOT' | 'QUIT' | 'WRONG_ANSWER' | 'TIMEOUT',
    correctAnswer?: string
  ) => {
    setPlayer(finalPlayer);
    setFinishReason(reason);
    setCorrectAnswerText(correctAnswer);
    setStage('WINNER');
  };

  // Restart / Reset
  const handlePlayAgain = () => {
    setPlayer({
      name: player.name,
      difficulty: player.difficulty,
      score: 0,
      highestLevel: 0,
      totalWinnings: '₹0',
      totalWinningsAmount: 0,
    });
    setStage('HOME');
  };

  return (
    <div
      className="w-full min-h-screen bg-cover bg-center bg-no-repeat bg-fixed font-sans antialiased text-white selection:bg-amber-500 selection:text-slate-950 relative overflow-x-hidden"
      style={{
        backgroundImage: `radial-gradient(circle at center, rgba(30, 4, 60, 0.45) 0%, rgba(10, 1, 24, 0.82) 100%), url(${kbcBg})`,
      }}
    >
      {stage === 'HOME' && (
        <HomeScreen
          onStartGame={handleStartGame}
          onOpenFFF={handleOpenFFF}
        />
      )}

      {stage === 'FFF' && (
        <FFFScreen
          playerName={player.name}
          onWinFFF={handleWinFFF}
          onSkipFFF={() => setStage('GAME')}
        />
      )}

      {stage === 'GAME' && (
        <GameScreen
          player={player}
          onFinishGame={handleFinishGame}
        />
      )}

      {stage === 'WINNER' && (
        <WinnerScreen
          player={player}
          reason={finishReason}
          correctAnswerText={correctAnswerText}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}

