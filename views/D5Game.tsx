
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface D5GameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  override5DDigits: number[] | null;
  onSetOverride5DDigits: (digits: number[] | null) => void;
  onBack: () => void;
}

const D5Game: React.FC<D5GameProps> = ({ balance, onBet, onWin, userBets, override5DDigits, onSetOverride5DDigits, onBack }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");
  const [digits, setDigits] = useState([0, 0, 0, 0, 0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedPos, setSelectedPos] = useState(0); 
  const [betAmount, setBetAmount] = useState(10);
  const [activeBets, setActiveBets] = useState<{ pos: number, num: number, amount: number, id: string }[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 60000;
      const cycleTime = now % periodDuration;
      const drawTime = 55000;
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      if (cycleTime < drawTime) {
        setIsSpinning(false);
        setTimeLeft(Math.ceil((drawTime - cycleTime) / 1000));
        if (cycleTime < 1000) setActiveBets([]);
      } else {
        if (!isSpinning) {
          let hash = 0;
          const seed = currentPeriod + "5d_lotto_final";
          for (let i = 0; i < seed.length; i++) {
            hash = ((hash << 5) - hash) + seed.charCodeAt(i);
            hash |= 0;
          }
          const newDigits = [
            Math.abs(hash) % 10,
            Math.abs(hash >> 4) % 10,
            Math.abs(hash >> 8) % 10,
            Math.abs(hash >> 12) % 10,
            Math.abs(hash >> 16) % 10
          ];

          let finalDigits = newDigits;
          if (override5DDigits) {
            finalDigits = override5DDigits;
            onSetOverride5DDigits(null);
          }

          setDigits(finalDigits);
          setIsSpinning(true);

          setTimeout(() => {
             activeBets.forEach(b => {
                const win = finalDigits[b.pos] === b.num;
                onWin(b.id, win ? b.amount * 9 : 0);
             });
          }, 2000);
        }
        setTimeLeft(Math.ceil((periodDuration - cycleTime) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isSpinning, activeBets, override5DDigits, onSetOverride5DDigits, onWin]);

  const placeBetClick = (num: number) => {
    if (isSpinning || timeLeft <= 5) return;
    const betId = onBet({ selection: `Pos ${['A','B','C','D','E'][selectedPos]}: ${num}`, amount: betAmount, game: GameType.D5, period });
    if (betId) {
        setActiveBets(prev => [...prev, { pos: selectedPos, num, amount: betAmount, id: betId }]);
    }
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">❮</button>
          <h2 className="text-xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">5D Lotre</h2>
        </div>
        <p className="text-xs font-mono font-black text-gray-500">#{period}</p>
      </div>

      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 flex flex-col items-center">
         <div className="flex gap-2 mb-6">
           {digits.map((d, i) => (
             <div key={i} className={`w-12 h-16 bg-gradient-to-b from-purple-600 to-purple-900 rounded-xl flex items-center justify-center text-2xl font-black border border-white/10 ${isSpinning ? 'animate-pulse' : ''}`}>
               {d}
             </div>
           ))}
         </div>
         <div className="w-full flex justify-between items-center px-4">
            <span className="text-[10px] font-black uppercase text-gray-500">Time Left</span>
            <span className="text-3xl font-black font-orbitron text-purple-400">{timeLeft}s</span>
         </div>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {['A', 'B', 'C', 'D', 'E'].map((l, i) => (
          <button key={l} onClick={() => setSelectedPos(i)} className={`py-3 rounded-xl font-black text-xs border transition-all ${selectedPos === i ? 'bg-purple-600 border-purple-400' : 'bg-white/5 border-white/5 text-gray-500'}`}>
            Position {l}
          </button>
        ))}
      </div>

      <div className="bg-black/20 p-6 rounded-[2.5rem] grid grid-cols-5 gap-4 border border-white/5">
        {[0,1,2,3,4,5,6,7,8,9].map(n => (
          <button key={n} onClick={() => placeBetClick(n)} className="aspect-square bg-[#1e2330] rounded-xl flex items-center justify-center font-black text-lg border border-white/5 active:scale-90 transition-all">
            {n}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5">
        <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} className="w-10 h-10 bg-white/5 rounded-xl">-</button>
        <div className="text-center">
           <p className="text-[8px] text-gray-500 uppercase">Bet Value</p>
           <div className="flex items-center gap-2">
             <p className="text-lg font-black font-orbitron text-yellow-500">🪙 {betAmount}</p>
             <button onClick={() => setBetAmount(balance)} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
           </div>
        </div>
        <button onClick={() => setBetAmount(betAmount + 10)} className="w-10 h-10 bg-white/5 rounded-xl">+</button>
      </div>

      <MiniHistory userBets={userBets} gameName="5D" />
    </div>
  );
};

export default D5Game;
