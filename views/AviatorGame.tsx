
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface AviatorGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideCrashPoint: number | null;
  onSetOverrideCrashPoint: (point: number | null) => void;
  onBack: () => void;
}

const AviatorGame: React.FC<AviatorGameProps> = ({ balance, onBet, onWin, userBets, overrideCrashPoint, onSetOverrideCrashPoint, onBack }) => {
  const [multiplier, setMultiplier] = useState(1.00);
  const [timeLeft, setTimeLeft] = useState(0);
  const [period, setPeriod] = useState("");
  const [isFlying, setIsFlying] = useState(false);
  const [isCrashed, setIsCrashed] = useState(false);
  const [crashPoint, setCrashPoint] = useState(1.00);
  const [betAmount, setBetAmount] = useState(10);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [cashedOut, setCashedOut] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 30000;
      const cycleTime = now % periodDuration;
      const waitTime = 10000;
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      let hash = 0;
      const seed = currentPeriod + "aviator_v1";
      for (let i = 0; i < seed.length; i++) {
        hash = ((hash << 5) - hash) + seed.charCodeAt(i);
        hash |= 0;
      }
      const deterministicCrash = 1 + (Math.abs(hash) % 500) / 100;

      let effectiveCrashPoint = deterministicCrash;
      if (!isFlying && overrideCrashPoint !== null) {
        effectiveCrashPoint = overrideCrashPoint;
        onSetOverrideCrashPoint(null);
      }

      setCrashPoint(effectiveCrashPoint);

      if (cycleTime < waitTime) {
        if (isFlying && activeBetId && !cashedOut) {
            onWin(activeBetId, 0); // Lost bet on cycle reset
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
        const elapsedFlight = (cycleTime - waitTime) / 1000;
        const currentMult = Math.pow(1.08, elapsedFlight);
        if (currentMult >= effectiveCrashPoint) {
          if (!isCrashed && activeBetId && !cashedOut) {
              onWin(activeBetId, 0); // Lost bet on crash
          }
          setIsCrashed(true);
          setMultiplier(effectiveCrashPoint);
        } else {
          setMultiplier(currentMult);
        }
      }
    }, 100);
    return () => clearInterval(interval);
  }, [overrideCrashPoint, onSetOverrideCrashPoint, isFlying, activeBetId, cashedOut, onWin]);

  const handlePlaceBet = () => {
    if (!isFlying && !activeBetId && balance >= betAmount) {
      const id = onBet({ selection: 'Fly', amount: betAmount, game: GameType.AVIATOR, period });
      if (id) setActiveBetId(id);
    }
  };

  const handleCashOut = () => {
    if (isFlying && !isCrashed && activeBetId && !cashedOut) {
      const winAmount = betAmount * multiplier;
      onWin(activeBetId, winAmount);
      setCashedOut(true);
      alert(`Cashed out at ${multiplier.toFixed(2)}x! Won 🪙 ${winAmount.toFixed(0)}`);
    }
  };

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all">❮</button>
        <h2 className="text-xl font-bold font-orbitron">Aviator</h2>
      </div>

      <div className="h-64 bg-[#0a0c10] rounded-[2rem] border border-red-500/20 relative overflow-hidden flex flex-col items-center justify-center">
        {!isFlying ? (
          <div className="text-center z-10 scale-in-center">
            <p className="text-[10px] text-red-500 font-black uppercase tracking-[0.3em] mb-2">Next Round Starts In</p>
            <p className="text-6xl font-black font-orbitron text-white">{timeLeft}s</p>
          </div>
        ) : (
          <div className="text-center z-10 transition-all duration-300">
            <p className={`text-7xl font-black font-orbitron transition-colors ${isCrashed ? 'text-red-600' : 'text-white'}`}>
              {multiplier.toFixed(2)}x
            </p>
            {isCrashed ? (
              <p className="text-sm font-black text-red-600 uppercase mt-2 tracking-widest animate-pulse">FLEW AWAY!</p>
            ) : cashedOut ? (
              <p className="text-sm font-black text-green-500 uppercase mt-2 tracking-widest">CASHED OUT!</p>
            ) : (
              <div className="mt-8 relative h-12 w-full flex justify-center items-center">
                 <div className="text-5xl animate-bounce">✈️</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center bg-black/40 p-4 rounded-2xl border border-white/5">
           <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={isFlying} className={`w-12 h-12 rounded-2xl font-black text-xl ${isFlying ? 'opacity-50 cursor-not-allowed' : 'bg-white/5 active:scale-90'}`}>-</button>
           <div className="text-center">
              <p className="text-[9px] text-gray-500 font-bold uppercase mb-1">Bet Amount</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black font-orbitron">🪙 {betAmount}</span>
                <button onClick={() => setBetAmount(balance)} disabled={isFlying} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
              </div>
           </div>
           <button onClick={() => setBetAmount(betAmount + 10)} disabled={isFlying} className={`w-12 h-12 rounded-2xl font-black text-xl ${isFlying ? 'opacity-50 cursor-not-allowed' : 'bg-white/5 active:scale-90'}`}>+</button>
        </div>

        {!isFlying ? (
          <button disabled={!!activeBetId} onClick={handlePlaceBet} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-green-600 text-white'}`}>
            {activeBetId ? 'Waiting for Start...' : 'Place Bet'}
          </button>
        ) : (
          <button disabled={isCrashed || cashedOut || !activeBetId} onClick={handleCashOut} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${isCrashed || cashedOut || !activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-yellow-500 text-black'}`}>
            {cashedOut ? 'Won!' : isCrashed ? 'Crashed' : `Cash Out ${(betAmount * multiplier).toFixed(0)}`}
          </button>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Aviator" />
    </div>
  );
};

export default AviatorGame;
