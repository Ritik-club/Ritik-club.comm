
import React, { useState, useEffect, useCallback, useRef } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface VortexGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideResult: number | null;
  onSetOverrideResult: (result: number | null) => void;
  onBack: () => void;
}

enum VortexSector {
  RED = 'RED',
  GREEN = 'GREEN',
  BLUE = 'BLUE',
  GOLD = 'GOLD'
}

const SECTOR_CONFIG: Record<number, { sector: VortexSector, color: string, payout: number }> = {
  0: { sector: VortexSector.GOLD, color: 'bg-yellow-500', payout: 20 },
  1: { sector: VortexSector.GREEN, color: 'bg-green-500', payout: 2 },
  2: { sector: VortexSector.RED, color: 'bg-red-500', payout: 2 },
  3: { sector: VortexSector.GREEN, color: 'bg-green-500', payout: 2 },
  4: { sector: VortexSector.RED, color: 'bg-red-500', payout: 2 },
  5: { sector: VortexSector.BLUE, color: 'bg-blue-500', payout: 5 },
  6: { sector: VortexSector.RED, color: 'bg-red-500', payout: 2 },
  7: { sector: VortexSector.GREEN, color: 'bg-green-500', payout: 2 },
  8: { sector: VortexSector.RED, color: 'bg-red-500', payout: 2 },
  9: { sector: VortexSector.GREEN, color: 'bg-green-500', payout: 2 },
};

const VortexGame: React.FC<VortexGameProps> = ({ balance, onBet, onWin, userBets, overrideResult, onSetOverrideResult, onBack }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [period, setPeriod] = useState("");
  const [activeBets, setActiveBets] = useState<{ selection: any, amount: number, id: string }[]>([]);
  const [selectedAmount, setSelectedAmount] = useState(10);
  const [lastWinningNum, setLastWinningNum] = useState<number | null>(null);

  const spinInterval = useRef<any>(null);

  const getResultFromHash = useCallback((p: string) => {
    let hash = 0;
    const seed = p + "vortex_v2_ritik_official";
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash) % 10;
  }, []);

  useEffect(() => {
    spinInterval.current = setInterval(() => {
      const now = Date.now();
      const periodDuration = 30000; // 30s per round
      const cycleTime = now % periodDuration;
      const bettingPhaseEnd = 24000; // 24s betting, 6s result animation
      const currentPeriod = Math.floor(now / periodDuration).toString();
      setPeriod(currentPeriod);

      if (cycleTime < bettingPhaseEnd) {
        setIsSpinning(false);
        setTimeLeft(Math.ceil((bettingPhaseEnd - cycleTime) / 1000));
        if (cycleTime < 500) {
          setActiveBets([]);
        }
      } else {
        if (!isSpinning) {
          const deterministicResult = getResultFromHash(currentPeriod);
          const finalResultNum = overrideResult !== null ? overrideResult : deterministicResult;
          if (overrideResult !== null) onSetOverrideResult(null);

          setLastWinningNum(finalResultNum);

          const segmentSize = 36;
          const targetAngle = 360 - (finalResultNum * segmentSize);
          const totalRotation = 360 * 5 + targetAngle; 
          
          setWheelAngle(prev => prev + totalRotation);
          setIsSpinning(true);

          setTimeout(() => {
            const resultConfig = SECTOR_CONFIG[finalResultNum];
            
            activeBets.forEach(bet => {
              let won = false;
              if (bet.selection === resultConfig.sector) won = true;
              if (bet.selection === finalResultNum) won = true;

              const multiplier = typeof bet.selection === 'number' ? 9 : resultConfig.payout;
              onWin(bet.id, won ? bet.amount * multiplier : 0);
            });
          }, 4500);
        }
        setTimeLeft(Math.ceil((periodDuration - cycleTime) / 1000));
      }
    }, 1000);

    return () => clearInterval(spinInterval.current);
  }, [isSpinning, activeBets, overrideResult, onSetOverrideResult, getResultFromHash, onWin]);

  const handlePlaceBetClick = (selection: any) => {
    if (isSpinning || timeLeft <= 2) return;
    const id = onBet({ selection, amount: selectedAmount, game: GameType.VORTEX, period });
    if (id) {
        setActiveBets(prev => [...prev, { selection, amount: selectedAmount, id }]);
    }
  };

  const getActiveBetAmount = (selection: any) => {
    return activeBets
      .filter(b => b.selection === selection)
      .reduce((sum, b) => sum + b.amount, 0);
  };

  return (
    <div className="p-4 space-y-6 flex flex-col items-center animate-in fade-in duration-500 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between w-full mb-2">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all border border-white/5">❮</button>
          <h2 className="text-xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">Vortex Wheel</h2>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-gray-500 font-black uppercase">Period</p>
          <p className="text-xs font-mono font-black">{period}</p>
        </div>
      </div>

      {/* Wheel Area */}
      <div className="relative w-72 h-72 mb-4">
        {/* Pointer */}
        <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-8 h-10 z-30 drop-shadow-lg">
          <div className="w-full h-full bg-white clip-path-triangle rotate-180"></div>
          <style>{`.clip-path-triangle { clip-path: polygon(50% 0%, 0% 100%, 100% 100%); }`}</style>
        </div>

        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border-[12px] border-[#1e2330] shadow-[0_0_50px_rgba(139,92,246,0.3)] z-10"></div>
        
        {/* The Wheel */}
        <div 
          className="w-full h-full rounded-full border-4 border-[#2d3345] relative overflow-hidden transition-all duration-[4s] cubic-bezier(0.15, 0, 0.15, 1)"
          style={{ 
            transform: `rotate(${wheelAngle}deg)`,
            background: `conic-gradient(
              #eab308 0deg 36deg,
              #22c55e 36deg 72deg,
              #ef4444 72deg 108deg,
              #22c55e 108deg 144deg,
              #ef4444 144deg 180deg,
              #3b82f6 180deg 216deg,
              #ef4444 216deg 252deg,
              #22c55e 252deg 288deg,
              #ef4444 288deg 324deg,
              #22c55e 324deg 360deg
            )`
          }}
        >
          {/* Numbers on Wheel */}
          {[0,1,2,3,4,5,6,7,8,9].map(n => (
            <div 
              key={n} 
              className="absolute top-0 left-1/2 -translate-x-1/2 h-1/2 origin-bottom flex items-start pt-4 font-black text-white text-xl drop-shadow-md"
              style={{ transform: `rotate(${n * 36 + 18}deg)` }}
            >
              {n}
            </div>
          ))}
          
          {/* Decorative center */}
          <div className="absolute inset-[35%] bg-[#11131a] rounded-full border-4 border-white/10 z-20 flex items-center justify-center shadow-inner">
             <span className="text-3xl animate-pulse">🌀</span>
          </div>
        </div>
      </div>

      {/* Timer & Betting Info */}
      <div className="w-full bg-[#1e2330] rounded-[2rem] p-5 border border-white/5 flex justify-between items-center shadow-xl">
        <div>
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Next Spin</p>
          <p className={`text-2xl font-black font-orbitron ${timeLeft <= 5 ? 'text-red-500' : 'text-purple-400'}`}>
            {timeLeft}s
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Chip</p>
          <div className="flex gap-1.5 mt-1 overflow-x-auto no-scrollbar">
             {[10, 50, 100, 500].map(amt => (
               <button 
                 key={amt} 
                 onClick={() => setSelectedAmount(amt)}
                 className={`w-8 h-8 flex-shrink-0 rounded-full text-[8px] font-black border transition-all ${selectedAmount === amt ? 'bg-purple-600 border-white scale-110 shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}
               >
                 {amt}
               </button>
             ))}
             <button onClick={() => setSelectedAmount(balance)} className={`w-10 h-8 flex-shrink-0 rounded-full text-[8px] font-black border transition-all ${selectedAmount === balance ? 'bg-red-600 border-white' : 'bg-gradient-to-tr from-yellow-600 to-red-600 text-white'}`}>ALL</button>
          </div>
        </div>
      </div>

      {/* Betting Grid */}
      <div className="w-full space-y-4">
        {/* Colors/Special Sectors */}
        <div className="grid grid-cols-4 gap-3">
          {[
            { id: VortexSector.RED, label: 'Red (2x)', color: 'bg-red-500' },
            { id: VortexSector.GREEN, label: 'Green (2x)', color: 'bg-green-500' },
            { id: VortexSector.BLUE, label: 'Blue (5x)', color: 'bg-blue-500' },
            { id: VortexSector.GOLD, label: 'Gold (20x)', color: 'bg-yellow-500 text-black' },
          ].map(s => (
            <button 
              key={s.id} 
              onClick={() => handlePlaceBetClick(s.id)}
              disabled={isSpinning || timeLeft <= 2}
              className={`${s.color} rounded-2xl h-20 flex flex-col items-center justify-center p-2 relative shadow-lg active:scale-95 transition-all overflow-hidden ${isSpinning || timeLeft <= 2 ? 'opacity-50 grayscale' : ''}`}
            >
              <span className="text-[10px] font-black uppercase leading-tight text-center">{s.label}</span>
              {getActiveBetAmount(s.id) > 0 && (
                <div className="absolute bottom-1 right-1 bg-white text-black text-[8px] font-black px-1 rounded border border-black/20">
                  🪙 {getActiveBetAmount(s.id)}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Numbers Grid */}
        <div className="bg-black/20 p-4 rounded-3xl grid grid-cols-5 gap-3 border border-white/5">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => {
            const config = SECTOR_CONFIG[n];
            return (
              <button 
                key={n} 
                onClick={() => handlePlaceBetClick(n)}
                disabled={isSpinning || timeLeft <= 2}
                className={`aspect-square rounded-xl flex items-center justify-center font-black text-lg border-2 relative transition-all active:scale-90 ${config.color} border-white/10 ${isSpinning || timeLeft <= 2 ? 'opacity-50' : ''}`}
              >
                {n}
                {getActiveBetAmount(n) > 0 && (
                  <div className="absolute -top-1 -right-1 bg-white text-black text-[7px] font-black px-1 rounded-full shadow-md">
                    {getActiveBetAmount(n)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <MiniHistory userBets={userBets} gameName="Vortex" />
    </div>
  );
};

export default VortexGame;
