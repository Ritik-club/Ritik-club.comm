
import React, { useState, useEffect, useRef } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface PlinkoGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overridePlinkoIndex: number | null;
  onSetOverridePlinkoIndex: (idx: number | null) => void;
  onBack: () => void;
}

const PlinkoGame: React.FC<PlinkoGameProps> = ({ balance, onBet, onWin, userBets, overridePlinkoIndex, onSetOverridePlinkoIndex, onBack }) => {
  const [isDropping, setIsDropping] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [ballPos, setBallPos] = useState({ x: 50, y: -10 });
  const multipliers = [10, 5, 2, 1, 0.5, 0.2, 0.5, 1, 2, 5, 10];

  const dropBall = () => {
    if (isDropping || balance < betAmount) return;
    
    const betId = onBet({ selection: 'Gravity Drop', amount: betAmount, game: GameType.PLINKO, period: 'Global' });
    if (!betId) return;

    setIsDropping(true);
    setBallPos({ x: 50, y: -10 });

    let targetIdx = Math.floor(Math.random() * multipliers.length);
    if (overridePlinkoIndex !== null) {
      targetIdx = overridePlinkoIndex;
      onSetOverridePlinkoIndex(null);
    }

    const targetX = 10 + (targetIdx * 8);

    let step = 0;
    const interval = setInterval(() => {
       step++;
       setBallPos(prev => ({
          x: prev.x + (targetX - prev.x) * 0.1,
          y: prev.y + 10
       }));

       if (step >= 25) {
          clearInterval(interval);
          const winAmount = betAmount * multipliers[targetIdx];
          onWin(betId, winAmount);
          setIsDropping(false);
          setBallPos({ x: 50, y: -10 });
          alert(`Plinko Hit! Multiplier: ${multipliers[targetIdx]}x. Won 🪙 ${winAmount.toLocaleString()}`);
       }
    }, 100);
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 flex flex-col h-full pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">❮</button>
        <h2 className="text-xl font-black font-orbitron">Plinko</h2>
      </div>

      <div className="flex-1 bg-black/40 rounded-[3rem] border border-white/5 relative overflow-hidden min-h-[400px]">
         {isDropping && (
            <div 
              className="absolute w-4 h-4 bg-yellow-500 rounded-full shadow-[0_0_15px_#eab308] z-20"
              style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
            />
         )}

         <div className="absolute inset-0 p-8 flex flex-col justify-between pt-16">
            {Array.from({ length: 8 }).map((_, row) => (
              <div key={row} className="flex justify-center gap-6">
                 {Array.from({ length: row + 3 }).map((_, col) => (
                   <div key={col} className="w-1.5 h-1.5 bg-gray-700 rounded-full"></div>
                 ))}
              </div>
            ))}
         </div>

         <div className="absolute bottom-4 left-0 right-0 flex justify-around px-2">
            {multipliers.map((m, i) => (
              <div key={i} className="flex-1 mx-0.5 h-8 bg-blue-600/30 rounded flex items-center justify-center text-[8px] font-black border border-blue-500/20">
                {m}x
              </div>
            ))}
         </div>
      </div>

      <div className="bg-[#1e2330] p-8 rounded-[3rem] border border-white/5 space-y-6 shadow-2xl">
         <div className="flex justify-between items-center px-4">
            <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={isDropping} className="w-12 h-12 bg-white/5 rounded-2xl">-</button>
            <div className="text-center">
               <p className="text-[10px] text-gray-500 font-black uppercase mb-1">Drop Stake</p>
               <div className="flex items-center gap-2">
                  <p className="text-2xl font-black font-orbitron">🪙 {betAmount}</p>
                  <button onClick={() => setBetAmount(balance)} disabled={isDropping} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
               </div>
            </div>
            <button onClick={() => setBetAmount(betAmount + 10)} disabled={isDropping} className="w-12 h-12 bg-white/5 rounded-2xl">+</button>
         </div>
         <button onClick={dropBall} disabled={isDropping} className="w-full py-6 bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all">
            {isDropping ? 'Dropping...' : 'Drop Ball'}
         </button>
      </div>

      <MiniHistory userBets={userBets} gameName="Plinko" />
    </div>
  );
};

export default PlinkoGame;
