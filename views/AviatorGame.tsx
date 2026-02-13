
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

  // Auto Cash Out State
  const [autoCashOutEnabled, setAutoCashOutEnabled] = useState(false);
  const [autoCashOutValue, setAutoCashOutValue] = useState(2.0);

  // Sync override prop to internal crashPoint state immediately
  useEffect(() => {
    if (overrideCrashPoint !== null) {
      setCrashPoint(overrideCrashPoint);
      if (isFlying && multiplier >= overrideCrashPoint) {
        setIsCrashed(true);
      }
      onSetOverrideCrashPoint(null);
    }
  }, [overrideCrashPoint, multiplier, isFlying, onSetOverrideCrashPoint]);

  // Game Loop
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 30000;
      const cycleTime = now % periodDuration;
      const waitTime = 10000;
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      if (cycleTime < waitTime) {
        // Reset Phase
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
           
           let hash = 0;
           const seed = currentPeriod + "aviator_v1_secure";
           for (let i = 0; i < seed.length; i++) {
             hash = ((hash << 5) - hash) + seed.charCodeAt(i);
             hash |= 0;
           }
           setCrashPoint(1 + (Math.abs(hash) % 500) / 100);
        }
      } else {
        // Flight Phase
        setIsFlying(true);
        const elapsedFlight = (cycleTime - waitTime) / 1000;
        const currentMult = Math.pow(1.08, elapsedFlight);
        
        if (currentMult >= crashPoint) {
          if (!isCrashed && activeBetId && !cashedOut) {
              onWin(activeBetId, 0); 
          }
          setIsCrashed(true);
          setMultiplier(crashPoint);
        } else {
          setMultiplier(currentMult);
        }
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isFlying, activeBetId, cashedOut, onWin, crashPoint]);

  // Auto Cash Out Logic
  useEffect(() => {
    if (autoCashOutEnabled && isFlying && !isCrashed && !cashedOut && activeBetId) {
      if (multiplier >= autoCashOutValue) {
        handleCashOut();
      }
    }
  }, [multiplier, autoCashOutEnabled, autoCashOutValue, isFlying, isCrashed, cashedOut, activeBetId]);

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
    }
  };

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all border border-white/10">❮</button>
        <h2 className="text-xl font-bold font-orbitron uppercase tracking-tighter">Aviator</h2>
      </div>

      {/* Flight Display */}
      <div className="h-64 bg-[#0a0c10] rounded-[2.5rem] border border-red-500/20 relative overflow-hidden flex flex-col items-center justify-center shadow-inner">
        {!isFlying ? (
          <div className="text-center z-10 scale-in-center">
            <p className="text-[10px] text-red-500 font-black uppercase tracking-[0.3em] mb-2">Preparing for Takeoff</p>
            <p className="text-6xl font-black font-orbitron text-white">{timeLeft}s</p>
          </div>
        ) : (
          <div className="text-center z-10">
            <p className={`text-7xl font-black font-orbitron transition-all ${isCrashed ? 'text-red-600 scale-90' : 'text-white'}`}>
              {multiplier.toFixed(2)}x
            </p>
            {isCrashed ? (
              <p className="text-sm font-black text-red-600 uppercase mt-4 tracking-widest animate-pulse">RADAR LOST!</p>
            ) : cashedOut ? (
              <div className="mt-4 bg-green-500/10 px-4 py-2 rounded-full border border-green-500/20">
                <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">
                  {autoCashOutEnabled && multiplier >= autoCashOutValue ? 'Auto Cashed Out!' : 'Safe Landing!'}
                </p>
              </div>
            ) : (
              <div className="mt-12 relative flex flex-col items-center">
                 <div className="text-5xl animate-bounce">✈️</div>
                 <div className="mt-4 w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 animate-pulse" style={{width: '70%'}}></div>
                 </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Betting Controls */}
      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 space-y-5 shadow-2xl">
        {/* Bet Amount Control */}
        <div className="flex justify-between items-center bg-black/40 p-4 rounded-3xl border border-white/5">
           <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} disabled={isFlying} className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 ${isFlying ? 'opacity-30' : ''}`}>-</button>
           <div className="text-center">
              <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Bet Amount</p>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black font-orbitron text-white">🪙 {betAmount}</span>
                <button onClick={() => setBetAmount(balance)} disabled={isFlying} className="bg-red-600/20 text-red-500 text-[8px] font-black px-1.5 py-0.5 rounded border border-red-500/20 active:scale-90">MAX</button>
              </div>
           </div>
           <button onClick={() => setBetAmount(betAmount + 10)} disabled={isFlying} className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 ${isFlying ? 'opacity-30' : ''}`}>+</button>
        </div>

        {/* Auto Cash Out Controls */}
        <div className="flex items-center gap-4 bg-black/40 p-4 rounded-3xl border border-white/5">
           <div className="flex items-center gap-3">
              <div 
                onClick={() => !isFlying && setAutoCashOutEnabled(!autoCashOutEnabled)} 
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${autoCashOutEnabled ? 'bg-green-600' : 'bg-gray-700'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${autoCashOutEnabled ? 'left-7' : 'left-1'}`} />
              </div>
              <span className="text-[9px] font-black text-gray-400 uppercase">Auto Cash</span>
           </div>
           
           <div className="flex-1 flex items-center justify-end gap-2">
              <span className="text-[10px] font-black text-gray-500">@</span>
              <input 
                type="number" 
                step="0.1" 
                min="1.1" 
                disabled={isFlying || !autoCashOutEnabled}
                value={autoCashOutValue}
                onChange={(e) => setAutoCashOutValue(parseFloat(e.target.value) || 1.1)}
                className={`w-20 bg-[#171d2b] border border-white/10 rounded-xl px-2 py-2 text-center text-xs font-black focus:outline-none focus:ring-1 focus:ring-green-500 ${!autoCashOutEnabled ? 'opacity-30' : ''}`}
              />
              <span className="text-[10px] font-black text-green-500">x</span>
           </div>
        </div>

        {/* Main Action Button */}
        {!isFlying ? (
          <button disabled={!!activeBetId} onClick={handlePlaceBet} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-red-600 text-white shadow-red-900/20'}`}>
            {activeBetId ? 'Waiting...' : 'Place Bet'}
          </button>
        ) : (
          <button disabled={isCrashed || cashedOut || !activeBetId} onClick={handleCashOut} className={`w-full py-6 rounded-3xl font-black text-xl uppercase shadow-2xl transition-all active:scale-95 ${isCrashed || cashedOut || !activeBetId ? 'bg-gray-800 text-gray-500' : 'bg-yellow-500 text-black shadow-yellow-900/20'}`}>
            {cashedOut ? 'Won!' : isCrashed ? 'Crashed' : `Eject ${(betAmount * multiplier).toFixed(0)}`}
          </button>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Aviator" />
    </div>
  );
};

export default AviatorGame;
