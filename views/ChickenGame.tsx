
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface ChickenGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  generateChickenObstacles: (period: string) => number[];
  onBack: () => void;
}

const ChickenGame: React.FC<ChickenGameProps> = ({balance, onBet, onWin, userBets, generateChickenObstacles, onBack}) => {
  const [bet, setBet] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [period, setPeriod] = useState("");
  const [pos, setPos] = useState({ x: 2, y: 4 });
  const [obstacles, setObstacles] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    const update = () => {
      const p = Math.floor(Date.now() / 30000).toString();
      if (p !== period) {
        setPeriod(p);
        resetGame(p);
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [period, generateChickenObstacles]);

  const resetGame = (p: string) => {
    setIsPlaying(false);
    setGameOver(false);
    setWon(false);
    setPos({ x: 2, y: 4 });
    const newObstacles = generateChickenObstacles(p);
    setObstacles(newObstacles);
  };

  const startGame = () => {
    if (balance < bet) {
        alert("Insufficient balance!");
        return;
    }
    const id = onBet({ selection: 'Safe Path', amount: bet, game: GameType.CHICKEN, period });
    if (id) {
        setActiveBetId(id);
        setIsPlaying(true);
        setGameOver(false);
        setWon(false);
        setPos({ x: 2, y: 4 });
    }
  };

  const move = (dx: number, dy: number) => {
    if (!isPlaying || gameOver || won || !activeBetId) return;
    const newX = Math.max(0, Math.min(4, pos.x + dx));
    const newY = Math.max(0, Math.min(4, pos.y + dy));
    const idx = newY * 5 + newX;
    if (obstacles.includes(idx)) {
      setGameOver(true);
      setIsPlaying(false);
      onWin(activeBetId, 0);
    } else {
      setPos({ x: newX, y: newY });
      if (newY === 0) {
        setWon(true);
        setIsPlaying(false);
        onWin(activeBetId, bet * 5);
      }
    }
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-700 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all">❮</button>
        <h2 className="text-xl font-bold font-orbitron">Chicken</h2>
      </div>

      <div className="grid grid-cols-5 gap-2 bg-[#0a0c10] p-4 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        {Array(25).fill(null).map((_, i) => {
          const x = i % 5;
          const y = Math.floor(i / 5);
          const isPlayer = pos.x === x && pos.y === y;
          const isObs = obstacles.includes(i) && (gameOver || won);
          return (
            <div key={i} className={`aspect-square rounded-2xl transition-all duration-300 flex items-center justify-center text-2xl border ${y === 0 ? 'bg-green-500/5' : 'bg-[#1e2330] border-white/5'} ${isObs ? 'bg-red-500/30' : ''}`}>
              {isPlayer && <span className="animate-bounce">🍗</span>}
              {isObs && <span>🔥</span>}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-3 px-10">
        <div />
        <button onClick={() => move(0, -1)} disabled={!isPlaying} className="bg-white/5 aspect-square rounded-2xl flex items-center justify-center border border-white/10 active:scale-90">▲</button>
        <div />
        <button onClick={() => move(-1, 0)} disabled={!isPlaying} className="bg-white/5 aspect-square rounded-2xl flex items-center justify-center border border-white/10 active:scale-90">◀</button>
        <button onClick={() => move(0, 1)} disabled={!isPlaying} className="bg-white/5 aspect-square rounded-2xl flex items-center justify-center border border-white/10 active:scale-90">▼</button>
        <button onClick={() => move(1, 0)} disabled={!isPlaying} className="bg-white/5 aspect-square rounded-2xl flex items-center justify-center border border-white/10 active:scale-90">▶</button>
      </div>

      <div className="bg-[#1e2330] rounded-[3rem] p-6 border border-white/5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center bg-black/40 p-5 rounded-3xl border border-white/5">
           <button onClick={() => setBet(Math.max(10, bet - 10))} disabled={isPlaying} className={`w-12 h-12 bg-white/5 active:scale-90 ${isPlaying ? 'opacity-30' : ''}`}>-</button>
           <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase">Bet Amount</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black font-orbitron text-yellow-500">🪙 {bet}</span>
                <button onClick={() => setBet(balance)} disabled={isPlaying} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
              </div>
           </div>
           <button onClick={() => setBet(bet + 10)} disabled={isPlaying} className={`w-12 h-12 bg-white/5 active:scale-90 ${isPlaying ? 'opacity-30' : ''}`}>+</button>
        </div>
        {!isPlaying ? (
          <button onClick={startGame} className="w-full py-6 bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-[2rem] font-black text-lg uppercase shadow-2xl active:scale-95 transition-all">Start Global Journey</button>
        ) : (
          <div className="text-center py-5 bg-orange-500/10 rounded-3xl border border-orange-500/20 animate-pulse text-[10px] font-black text-orange-400 uppercase">Navigate Carefully...</div>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Chicken" />
    </div>
  );
};

export default ChickenGame;
