
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface DragonTigerGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideDTResult: string | null;
  onSetOverrideDTResult: (res: string | null) => void;
  onBack: () => void;
}

const DragonTigerGame: React.FC<DragonTigerGameProps> = ({ balance, onBet, onWin, userBets, overrideDTResult, onSetOverrideDTResult, onBack }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");
  const [dragonCard, setDragonCard] = useState<number | null>(null);
  const [tigerCard, setTigerCard] = useState<number | null>(null);
  const [isDealing, setIsDealing] = useState(false);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [betSelection, setBetSelection] = useState<any>(null);
  const [betAmount, setBetAmount] = useState(10);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const duration = 20000;
      const cycle = now % duration;
      const dealStart = 15000;
      const currentPeriod = Math.floor(now / duration).toString();
      setPeriod(currentPeriod);

      if (cycle < dealStart) {
        setIsDealing(false);
        setTimeLeft(Math.ceil((dealStart - cycle) / 1000));
        if (cycle < 1000) {
           setDragonCard(null);
           setTigerCard(null);
           setBetSelection(null);
           setActiveBetId(null);
        }
      } else {
        if (!isDealing) {
          let dVal = Math.floor(Math.random() * 13) + 1;
          let tVal = Math.floor(Math.random() * 13) + 1;
          
          if (overrideDTResult === 'Dragon') {
            dVal = 10; tVal = 2;
          } else if (overrideDTResult === 'Tiger') {
            dVal = 2; tVal = 10;
          } else if (overrideDTResult === 'Tie') {
            dVal = 8; tVal = 8;
          }
          
          if (overrideDTResult !== null) onSetOverrideDTResult(null);

          setDragonCard(dVal);
          setTigerCard(tVal);
          setIsDealing(true);

          setTimeout(() => {
             if (activeBetId && betSelection) {
                let win = false;
                if (betSelection === 'Dragon' && dVal > tVal) win = true;
                if (betSelection === 'Tiger' && tVal > dVal) win = true;
                if (betSelection === 'Tie' && dVal === tVal) win = true;

                const mult = betSelection === 'Tie' ? 8 : 1.98;
                onWin(activeBetId, win ? betAmount * mult : 0);
                if (win) alert(`Result: ${dVal > tVal ? 'Dragon Wins' : tVal > dVal ? 'Tiger Wins' : 'Tie'}. You won 🪙 ${(betAmount * mult).toLocaleString()}`);
             }
          }, 2000);
        }
        setTimeLeft(Math.ceil((duration - cycle) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isDealing, betSelection, activeBetId, betAmount, overrideDTResult, onSetOverrideDTResult, onWin]);

  const handleBetClick = (sel: string) => {
    if (isDealing || timeLeft <= 3 || !!activeBetId) return;
    const id = onBet({ selection: sel, amount: betAmount, game: GameType.DRAGON_TIGER, period });
    if (id) {
        setActiveBetId(id);
        setBetSelection(sel);
    }
  };

  return (
    <div className="p-4 space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">❮</button>
        <h2 className="text-xl font-black font-orbitron">Dragon & Tiger</h2>
      </div>

      <div className="flex justify-between items-center gap-8 h-48">
         <div className={`flex-1 h-full bg-[#1e2330] rounded-3xl border-2 flex flex-col items-center justify-center transition-all ${dragonCard !== null && tigerCard !== null && dragonCard > tigerCard ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)] scale-105' : 'border-white/5'}`}>
            <p className="text-[10px] font-black text-red-500 uppercase mb-4">Dragon</p>
            <div className="text-4xl font-black">{dragonCard || '?'}</div>
         </div>
         <div className="flex flex-col items-center">
            <p className="text-[10px] text-gray-500 uppercase font-black">Time</p>
            <p className="text-3xl font-black font-orbitron text-yellow-500">{timeLeft}s</p>
            <p className="text-[8px] text-gray-700 font-black mt-2">#{period}</p>
         </div>
         <div className={`flex-1 h-full bg-[#1e2330] rounded-3xl border-2 flex flex-col items-center justify-center transition-all ${dragonCard !== null && tigerCard !== null && tigerCard > dragonCard ? 'border-yellow-500 shadow-[0_0_20px_rgba(234,179,8,0.3)] scale-105' : 'border-white/5'}`}>
            <p className="text-[10px] font-black text-yellow-500 uppercase mb-4">Tiger</p>
            <div className="text-4xl font-black">{tigerCard || '?'}</div>
         </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
         <button onClick={() => handleBetClick('Dragon')} disabled={!!activeBetId} className={`h-32 rounded-3xl flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all border ${betSelection === 'Dragon' ? 'bg-red-400' : 'bg-red-600 border-red-400/20'}`}>
            <span className="text-xs font-black uppercase tracking-widest">Dragon</span>
            <span className="text-[8px] mt-1 opacity-60">1:1.98</span>
         </button>
         <button onClick={() => handleBetClick('Tie')} disabled={!!activeBetId} className={`h-32 rounded-3xl flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all border ${betSelection === 'Tie' ? 'bg-green-400' : 'bg-green-600 border-green-400/20'}`}>
            <span className="text-xs font-black uppercase tracking-widest">Tie</span>
            <span className="text-[8px] mt-1 opacity-60">1:8.0</span>
         </button>
         <button onClick={() => handleBetClick('Tiger')} disabled={!!activeBetId} className={`h-32 rounded-3xl flex flex-col items-center justify-center shadow-lg active:scale-95 transition-all border ${betSelection === 'Tiger' ? 'bg-yellow-400' : 'bg-yellow-600 border-yellow-400/20'}`}>
            <span className="text-xs font-black uppercase tracking-widest">Tiger</span>
            <span className="text-[8px] mt-1 opacity-60">1:1.98</span>
         </button>
      </div>

      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 flex justify-between items-center shadow-2xl">
         <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={!!activeBetId} className="w-12 h-12 bg-white/5 rounded-2xl active:scale-90">-</button>
         <div className="text-center">
            <p className="text-[10px] text-gray-500 font-black uppercase mb-1">Stake Amount</p>
            <div className="flex items-center gap-2">
               <p className="text-2xl font-black font-orbitron text-white">🪙 {betAmount}</p>
               <button onClick={() => setBetAmount(balance)} disabled={!!activeBetId} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
            </div>
         </div>
         <button onClick={() => setBetAmount(betAmount + 10)} disabled={!!activeBetId} className="w-12 h-12 bg-white/5 rounded-2xl active:scale-90">+</button>
      </div>

      <MiniHistory userBets={userBets} gameName="Dragon Tiger" />
    </div>
  );
};

export default DragonTigerGame;
