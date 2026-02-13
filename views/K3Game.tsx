
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface K3GameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideK3Dice: number[] | null;
  onSetOverrideK3Dice: (dice: number[] | null) => void;
  onBack: () => void;
}

const K3Game: React.FC<K3GameProps> = ({ balance, onBet, onWin, userBets, overrideK3Dice, onSetOverrideK3Dice, onBack }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");
  const [dice, setDice] = useState([1, 1, 1]);
  const [isRolling, setIsRolling] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [activeBets, setActiveBets] = useState<{ selection: any, amount: number, id: string }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 60000;
      const cycleTime = now % periodDuration;
      const rollStartTime = 54000;
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      if (cycleTime < rollStartTime) {
        setIsRolling(false);
        setTimeLeft(Math.ceil((rollStartTime - cycleTime) / 1000));
        if (cycleTime < 1000) setActiveBets([]);
      } else {
        if (!isRolling) {
          let hash = 0;
          const seed = currentPeriod + "k3_dice_engine";
          for (let i = 0; i < seed.length; i++) {
            hash = ((hash << 5) - hash) + seed.charCodeAt(i);
            hash |= 0;
          }
          const d1 = (Math.abs(hash) % 6) + 1;
          const d2 = (Math.abs(hash >> 2) % 6) + 1;
          const d3 = (Math.abs(hash >> 4) % 6) + 1;
          
          let finalDice = [d1, d2, d3];
          if (overrideK3Dice) {
            finalDice = overrideK3Dice;
            onSetOverrideK3Dice(null);
          }

          setDice(finalDice);
          setIsRolling(true);

          const sum = finalDice.reduce((a, b) => a + b, 0);
          setTimeout(() => {
             activeBets.forEach(bet => {
                let win = false;
                let mult = 1.98;
                if (bet.selection === 'Big' && sum >= 11) win = true;
                if (bet.selection === 'Small' && sum <= 10) win = true;
                if (bet.selection === 'Odd' && sum % 2 !== 0) win = true;
                if (bet.selection === 'Even' && sum % 2 === 0) win = true;
                if (typeof bet.selection === 'number' && bet.selection === sum) {
                    win = true;
                    mult = 9; 
                }
                const payout = win ? bet.amount * mult : 0;
                onWin(bet.id, payout);
             });
          }, 3000);
        }
        setTimeLeft(Math.ceil((periodDuration - cycleTime) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isRolling, activeBets, overrideK3Dice, onSetOverrideK3Dice, onWin]);

  const handleBetClick = (selection: any) => {
    if (isRolling || timeLeft <= 5) return;
    const betId = onBet({ selection, amount: betAmount, game: GameType.K3, period });
    if (betId) {
        setActiveBets(prev => [...prev, { selection, amount: betAmount, id: betId }]);
    }
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/5 shadow-lg">❮</button>
          <h2 className="text-xl font-black font-orbitron">K3 Lotre</h2>
        </div>
        <div className="text-right">
           <p className="text-[10px] text-gray-500 font-black uppercase">Next Period</p>
           <p className="text-xs font-mono font-black">{period}</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 to-blue-950 p-8 rounded-[3rem] border border-blue-400/20 shadow-2xl flex flex-col items-center">
         <div className="flex gap-4 mb-8">
           {dice.map((d, i) => (
             <div key={i} className={`w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-black text-3xl font-black shadow-xl transition-all duration-500 ${isRolling ? 'animate-bounce opacity-50' : ''}`}>
               {d}
             </div>
           ))}
         </div>
         <div className="text-center">
            <p className="text-[10px] text-blue-300 font-bold uppercase tracking-[0.3em]">Remaining Time</p>
            <p className="text-5xl font-black font-orbitron text-white mt-1">{timeLeft}s</p>
         </div>
      </div>

      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 shadow-2xl space-y-4">
         <div className="grid grid-cols-4 gap-2">
           {['Big', 'Small', 'Odd', 'Even'].map(opt => (
             <button key={opt} onClick={() => handleBetClick(opt)} disabled={isRolling || timeLeft <= 5} className="py-4 bg-white/5 rounded-2xl font-black text-xs uppercase border border-white/5 active:scale-95 transition-all">
                {opt}
             </button>
           ))}
         </div>
         <div className="grid grid-cols-5 gap-2">
           {Array.from({ length: 16 }, (_, i) => i + 3).map(sum => (
             <button key={sum} onClick={() => handleBetClick(sum)} disabled={isRolling || timeLeft <= 5} className="aspect-square bg-white/5 rounded-xl flex items-center justify-center font-black text-sm border border-white/5 active:scale-90 transition-all">
               {sum}
             </button>
           ))}
         </div>
         <div className="flex justify-between items-center bg-black/40 p-4 rounded-2xl">
            <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} className="w-10 h-10 bg-white/5 rounded-xl">-</button>
            <div className="text-center">
               <p className="text-[8px] text-gray-500 font-bold uppercase">Chip</p>
               <div className="flex items-center gap-2">
                 <p className="text-lg font-black font-orbitron text-yellow-500">🪙 {betAmount}</p>
                 <button onClick={() => setBetAmount(balance)} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
               </div>
            </div>
            <button onClick={() => setBetAmount(betAmount + 10)} className="w-10 h-10 bg-white/5 rounded-xl">+</button>
         </div>
      </div>

      <MiniHistory userBets={userBets} gameName="K3" />
    </div>
  );
};

export default K3Game;
