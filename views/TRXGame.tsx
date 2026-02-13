
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface TRXGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideTRXDigit: number | null;
  onSetOverrideTRXDigit: (digit: number | null) => void;
  onBack: () => void;
}

const TRXGame: React.FC<TRXGameProps> = ({ balance, onBet, onWin, userBets, overrideTRXDigit, onSetOverrideTRXDigit, onBack }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");
  const [hash, setHash] = useState("00000000000000000000");
  const [isSyncing, setIsSyncing] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [myPrediction, setMyPrediction] = useState<any>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const duration = 30000;
      const cycle = now % duration;
      const syncTime = 25000;
      const currentPeriod = Math.floor(now / duration).toString();
      setPeriod(currentPeriod);

      if (cycle < syncTime) {
        setIsSyncing(false);
        setTimeLeft(Math.ceil((syncTime - cycle) / 1000));
        if (cycle < 1000) {
            setActiveBetId(null);
            setMyPrediction(null);
        }
      } else {
        if (!isSyncing) {
          let generatedHash = Math.random().toString(16).substring(2, 22).toUpperCase();
          let lastDigit = parseInt(generatedHash.slice(-1), 16) % 10;
          
          if (overrideTRXDigit !== null) {
            lastDigit = overrideTRXDigit;
            generatedHash = generatedHash.substring(0, generatedHash.length - 1) + lastDigit.toString(16).toUpperCase();
            onSetOverrideTRXDigit(null);
          }

          setHash(generatedHash);
          setIsSyncing(true);

          setTimeout(() => {
             if (activeBetId && myPrediction !== null) {
                let win = false;
                if (myPrediction === 'Big' && lastDigit >= 5) win = true;
                if (myPrediction === 'Small' && lastDigit < 5) win = true;
                if (typeof myPrediction === 'number' && myPrediction === lastDigit) win = true;

                const mult = typeof myPrediction === 'number' ? 9 : 1.98;
                onWin(activeBetId, win ? betAmount * mult : 0);
                if (win) alert(`TRX Win! Hash ends in ${lastDigit}. You won 🪙 ${(betAmount * mult).toLocaleString()}`);
             }
          }, 2000);
        }
        setTimeLeft(Math.ceil((duration - cycle) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isSyncing, activeBetId, myPrediction, betAmount, overrideTRXDigit, onSetOverrideTRXDigit, onWin]);

  const placeBetClick = (sel: any) => {
    if (isSyncing || timeLeft <= 5 || !!activeBetId) return;
    const id = onBet({ selection: sel, amount: betAmount, game: GameType.TRX, period });
    if (id) {
        setActiveBetId(id);
        setMyPrediction(sel);
    }
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between">
         <button onClick={onBack} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">❮</button>
         <div className="text-center">
            <h2 className="text-xl font-black font-orbitron text-red-500">TRX Win</h2>
            <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Block Hash Prediction</p>
         </div>
         <div className="w-10"></div>
      </div>

      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.1)] space-y-6">
         <div className="bg-black/40 p-4 rounded-2xl border border-white/5">
            <p className="text-[9px] text-gray-500 font-black uppercase mb-2">Block Hash ID</p>
            <p className="text-xs font-mono font-black break-all text-red-400">{hash}</p>
         </div>
         <div className="flex justify-between items-center px-2">
            <div>
               <p className="text-[9px] text-gray-600 font-black uppercase">Period</p>
               <p className="text-xs font-mono font-black">{period}</p>
            </div>
            <div className="text-right">
               <p className="text-[9px] text-gray-600 font-black uppercase">Countdown</p>
               <p className="text-2xl font-black font-orbitron text-red-500">{timeLeft}s</p>
            </div>
         </div>
      </div>

      <div className="flex justify-between items-center bg-[#1e2330] p-4 rounded-3xl border border-white/5 shadow-xl mb-4">
         <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={!!activeBetId} className="w-12 h-12 bg-white/5 rounded-2xl">-</button>
         <div className="text-center">
            <p className="text-[10px] text-gray-500 font-black uppercase mb-1">Bet Amount</p>
            <div className="flex items-center gap-2">
               <p className="text-xl font-black font-orbitron text-white">🪙 {betAmount}</p>
               <button onClick={() => setBetAmount(balance)} disabled={!!activeBetId} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
            </div>
         </div>
         <button onClick={() => setBetAmount(betAmount + 10)} disabled={!!activeBetId} className="w-12 h-12 bg-white/5 rounded-2xl">+</button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => placeBetClick('Big')} disabled={!!activeBetId} className={`py-6 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all ${myPrediction === 'Big' ? 'bg-orange-400' : 'bg-gradient-to-br from-orange-500 to-orange-700'}`}>BIG</button>
        <button onClick={() => placeBetClick('Small')} disabled={!!activeBetId} className={`py-6 rounded-3xl font-black text-xl shadow-xl active:scale-95 transition-all ${myPrediction === 'Small' ? 'bg-blue-400' : 'bg-gradient-to-br from-blue-500 to-blue-700'}`}>SMALL</button>
      </div>

      <div className="grid grid-cols-5 gap-2 bg-black/20 p-4 rounded-[2rem]">
        {[0,1,2,3,4,5,6,7,8,9].map(n => (
          <button key={n} onClick={() => placeBetClick(n)} disabled={!!activeBetId} className={`aspect-square rounded-xl flex items-center justify-center font-black text-lg border border-white/5 active:scale-90 transition-all ${myPrediction === n ? 'bg-red-400' : 'bg-[#1e2330]'}`}>
            {n}
          </button>
        ))}
      </div>

      <MiniHistory userBets={userBets} gameName="TRX" />
    </div>
  );
};

export default TRXGame;
