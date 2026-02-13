
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface MinesGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  generateMinesLayout: (period: string, mineCount: number) => number[];
  onBack: () => void;
}

const MinesGame: React.FC<MinesGameProps> = ({ balance, onBet, onWin, userBets, generateMinesLayout, onBack }) => {
  const [bet, setBet] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [period, setPeriod] = useState("");
  const [mines, setMines] = useState<number[]>([]);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [mineCount, setMineCount] = useState(3);

  useEffect(() => {
    const updatePeriod = () => {
      const p = Math.floor(Date.now() / 60000).toString();
      setPeriod(p);
    };
    updatePeriod();
    const interval = setInterval(updatePeriod, 1000);
    return () => clearInterval(interval);
  }, []);

  const startGame = () => {
    if (balance < bet) {
        alert("Insufficient balance!");
        return;
    }
    const id = onBet({ selection: `Mines x${mineCount}`, amount: bet, game: GameType.MINES, period });
    if (id) {
        setActiveBetId(id);
        const newMines = generateMinesLayout(period, mineCount);
        setMines(newMines);
        setRevealed([]);
        setGameOver(false);
        setIsPlaying(true);
    }
  };

  const handleTile = (idx: number) => {
    if (!isPlaying || revealed.includes(idx) || gameOver) return;
    if (mines.includes(idx)) {
      setGameOver(true);
      setIsPlaying(false);
      if (activeBetId) onWin(activeBetId, 0); // Loss
    } else {
      setRevealed(prev => [...prev, idx]);
    }
  };

  const cashOut = () => {
    if (!isPlaying || !activeBetId) return;
    const multiplier = 1 + (revealed.length * (0.2 + (mineCount * 0.1)));
    const winAmount = bet * multiplier;
    onWin(activeBetId, winAmount);
    setIsPlaying(false);
    setActiveBetId(null);
    alert(`Cashed out! Won 🪙 ${winAmount.toFixed(0)}`);
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all">❮</button>
        <h2 className="text-xl font-bold font-orbitron">Mines</h2>
      </div>

      <div className="grid grid-cols-5 gap-2 bg-[#0a0c10] p-4 rounded-[2.5rem] border border-white/5 shadow-2xl">
        {Array(25).fill(null).map((_, i) => (
          <button key={i} onClick={() => handleTile(i)} className={`aspect-square rounded-2xl transition-all duration-300 flex items-center justify-center text-xl active:scale-90 ${revealed.includes(i) ? 'bg-gradient-to-br from-green-500 to-green-700 shadow-lg' : gameOver && mines.includes(i) ? 'bg-gradient-to-br from-red-600 to-red-800' : 'bg-[#1e2330] border border-white/5 hover:bg-white/5'}`}>
            {revealed.includes(i) ? '💎' : gameOver && mines.includes(i) ? '💣' : ''}
          </button>
        ))}
      </div>

      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 space-y-6 shadow-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
            <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Bet Amount</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-black font-orbitron text-yellow-500">🪙 {bet}</p>
              <button onClick={() => setBet(balance)} disabled={isPlaying} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
            </div>
          </div>
          <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
            <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Mines Count</p>
            <select disabled={isPlaying} value={mineCount} onChange={(e) => setMineCount(Number(e.target.value))} className="bg-transparent text-lg font-black font-orbitron text-white outline-none w-full">
              {[1, 3, 5, 10, 20].map(m => <option key={m} value={m} className="bg-[#1e2330]">{m}</option>)}
            </select>
          </div>
        </div>
        {isPlaying ? (
          <button onClick={cashOut} disabled={revealed.length === 0} className={`w-full py-5 rounded-3xl font-black text-lg uppercase shadow-2xl transition-all active:scale-95 ${revealed.length === 0 ? 'bg-gray-700 text-gray-500' : 'bg-gradient-to-r from-yellow-600 to-yellow-500 text-black'}`}>
            {revealed.length === 0 ? 'Reveal Tile First' : `Cash Out 🪙 ${(bet * (1 + revealed.length * (0.2 + (mineCount * 0.1)))).toFixed(0)}`}
          </button>
        ) : (
          <button onClick={startGame} className="w-full py-5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-3xl font-black text-lg uppercase shadow-2xl active:scale-95 transition-all">
            Start Global Game
          </button>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Mines" />
    </div>
  );
};

export default MinesGame;
