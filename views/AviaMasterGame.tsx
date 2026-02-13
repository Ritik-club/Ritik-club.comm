
import React, { useState, useEffect, useRef } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface AviaMasterGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  onBack: () => void;
}

const AviaMasterGame: React.FC<AviaMasterGameProps> = ({ balance, onBet, onWin, userBets, onBack }) => {
  const [multiplier, setMultiplier] = useState(1.00);
  const [isFlying, setIsFlying] = useState(false);
  const [isCrashed, setIsCrashed] = useState(false);
  const [betAmount, setBetAmount] = useState(10);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [cashedOut, setCashedOut] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 25000;
      const cycleTime = now % periodDuration;
      const waitTime = 8000;
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      if (cycleTime < waitTime) {
        if (isFlying && activeBetId && !cashedOut) {
            onWin(activeBetId, 0); 
        }
        setIsFlying(false);
        setIsCrashed(false);
        setTimeLeft(Math.ceil((waitTime - cycleTime) / 1000));
        setMultiplier(1.00);
        if (cycleTime < 500) {
            setActiveBetId(null);
            setCashedOut(false);
        }
      } else {
        setIsFlying(true);
        const elapsed = (cycleTime - waitTime) / 1000;
        const currentMult = Math.pow(1.15, elapsed);
        
        // Simple deterministic crash logic for this view
        let hash = 0;
        const seed = currentPeriod + "aviamaster_v1";
        for (let i = 0; i < seed.length; i++) {
          hash = ((hash << 5) - hash) + seed.charCodeAt(i);
          hash |= 0;
        }
        const crashAt = 1 + (Math.abs(hash) % 1500) / 100;

        if (currentMult >= crashAt) {
          if (!isCrashed && activeBetId && !cashedOut) {
            onWin(activeBetId, 0);
          }
          setIsCrashed(true);
          setMultiplier(crashAt);
        } else {
          setMultiplier(currentMult);
        }
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isFlying, activeBetId, cashedOut, onWin]);

  const handlePlaceBet = () => {
    if (!isFlying && !activeBetId && balance >= betAmount) {
      const id = onBet({ selection: 'Master Flight', amount: betAmount, game: GameType.AVIA_MASTER, period });
      if (id) setActiveBetId(id);
    }
  };

  const handleCashOut = () => {
    if (isFlying && !isCrashed && activeBetId && !cashedOut) {
      const winAmount = betAmount * multiplier;
      onWin(activeBetId, winAmount);
      setCashedOut(true);
      alert(`Flight Successful! Ejected at ${multiplier.toFixed(2)}x. Won 🪙 ${winAmount.toFixed(0)}`);
    }
  };

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-500 pb-24 h-full flex flex-col">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all border border-white/10">❮</button>
        <div className="flex-1">
          <h2 className="text-xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-amber-600">Avia Master</h2>
          <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Global Radar Protocol</p>
        </div>
      </div>

      <div className="flex-1 min-h-[300px] bg-[#05070a] rounded-[3rem] border-2 border-yellow-500/20 relative overflow-hidden flex flex-col items-center justify-center">
        {/* Radar UI Decorations */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
           <div className="absolute inset-10 border border-yellow-500/30 rounded-full"></div>
           <div className="absolute inset-24 border border-yellow-500/30 rounded-full"></div>
           <div className="absolute top-1/2 left-0 w-full h-[0.5px] bg-yellow-500/40"></div>
           <div className="absolute left-1/2 top-0 w-[0.5px] h-full bg-yellow-500/40"></div>
        </div>

        {!isFlying ? (
          <div className="text-center z-10 space-y-4">
            <div className="w-16 h-16 bg-yellow-500/10 rounded-full mx-auto flex items-center justify-center border border-yellow-500/20">
               <span className="text-3xl animate-bounce">⛽</span>
            </div>
            <div>
               <p className="text-[10px] text-yellow-500/50 font-black uppercase tracking-[0.4em]">Preparing Flight</p>
               <p className="text-6xl font-black font-orbitron text-white mt-1">{timeLeft}s</p>
            </div>
          </div>
        ) : (
          <div className="text-center z-10 transition-all duration-300">
            <p className={`text-8xl font-black font-orbitron transition-all duration-500 ${isCrashed ? 'text-red-600 scale-90' : 'text-white'}`}>
              {multiplier.toFixed(2)}x
            </p>
            {isCrashed ? (
              <p className="text-sm font-black text-red-600 uppercase mt-4 tracking-widest animate-pulse">RADAR DISRUPTED</p>
            ) : cashedOut ? (
              <p className="text-sm font-black text-green-500 uppercase mt-4 tracking-widest">EJECT SUCCESSFUL</p>
            ) : (
              <div className="mt-8 flex flex-col items-center">
                 <div className="text-6xl animate-[spin_2s_linear_infinite]">🛸</div>
                 <div className="mt-6 w-40 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-500 animate-pulse" style={{width: '60%'}}></div>
                 </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center bg-black/40 p-4 rounded-3xl border border-white/5">
           <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={isFlying} className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 ${isFlying ? 'opacity-30' : ''}`}>-</button>
           <div className="text-center">
              <p className="text-[9px] text-gray-500 uppercase font-black">Bet Amount</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black font-orbitron text-yellow-500">🪙 {betAmount}</span>
                <button onClick={() => setBetAmount(balance)} disabled={isFlying} className="bg-red-600/20 text-red-500 text-[8px] font-black px-1.5 py-0.5 rounded border border-red-500/20 active:scale-90">ALL</button>
              </div>
           </div>
           <button onClick={() => setBetAmount(betAmount + 10)} disabled={isFlying} className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 ${isFlying ? 'opacity-30' : ''}`}>+</button>
        </div>

        {!isFlying ? (
          <button disabled={!!activeBetId} onClick={handlePlaceBet} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white border-b-4 border-blue-800'}`}>
            {activeBetId ? 'Awaiting Launch...' : 'Place Launch Bet'}
          </button>
        ) : (
          <button disabled={isCrashed || cashedOut || !activeBetId} onClick={handleCashOut} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${isCrashed || cashedOut || !activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black border-b-4 border-yellow-700'}`}>
            {cashedOut ? 'Ejected' : isCrashed ? 'Crashed' : `Eject ${(betAmount * multiplier).toFixed(0)}`}
          </button>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Avia Master" />
    </div>
  );
};

export default AviaMasterGame;
