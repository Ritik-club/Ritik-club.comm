
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameMode, GameResult, ColorType, BigSmallType, UserBet } from '../types.ts';
import { COLOR_CONFIG } from '../constants.tsx';
import MiniHistory from '../components/MiniHistory.tsx';

interface WinGoGameProps {
  activeMode: GameMode;
  setActiveMode: (mode: GameMode) => void;
  timeLeft: number;
  period: string;
  results: GameResult[];
  balance: number;
  onBet: (bet: any) => void;
  userBets: UserBet[];
  lastProfit: number;
  triggerWinLossAnimation: boolean;
  onWinLossAnimationComplete: () => void;
  overrideNumber: number | null;
  onBack: () => void;
}

const WinGoGame: React.FC<WinGoGameProps> = ({ activeMode, setActiveMode, timeLeft, period, results, balance, onBet, userBets, lastProfit, triggerWinLossAnimation, onWinLossAnimationComplete, overrideNumber, onBack }) => {
  const [selectedMultiplier, setSelectedMultiplier] = useState(1);
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const [betConfirmation, setBetConfirmation] = useState<{type: any, label: string; amount: number; potentialPayout: number;} | null>(null);
  const betGridRef = useRef<HTMLDivElement>(null);

  const formatTimer = (s: number) => ({
    m: Math.floor(s / 60).toString().padStart(2, '0'),
    s: (s % 60).toString().padStart(2, '0')
  });

  const timer = formatTimer(timeLeft);
  const isBettingClosed = timeLeft <= 5;

  const calculatePayouts = useCallback((selection: any, multiplier: number, amountOverride?: number) => {
    const baseBet = 10;
    const amount = amountOverride || (baseBet * multiplier);
    let potentialPayout = 0;
    if (typeof selection === 'number') {
      potentialPayout = amount * 9;
    } else if (selection === 'Big' || selection === 'Small') {
      potentialPayout = amount * 1.98;
    } else if (selection === ColorType.GREEN || selection === ColorType.RED) {
      potentialPayout = amount * 2;
    } else if (selection === ColorType.VIOLET) {
      potentialPayout = amount * 4.5;
    }
    return { amount, potentialPayout };
  }, []);

  const handleBetSelection = (type: any, label: string) => {
    if (isBettingClosed) return;
    const { amount, potentialPayout } = calculatePayouts(type, selectedMultiplier);
    setBetConfirmation({ type, label, amount, potentialPayout });
  };

  const handleMultiplierSelect = (m: number) => {
    setSelectedMultiplier(m);
    setCustomAmount(null);
    if (betConfirmation) {
        const { amount, potentialPayout } = calculatePayouts(betConfirmation.type, m);
        setBetConfirmation(prev => prev ? { ...prev, amount, potentialPayout } : null);
    }
  };

  const handleAllIn = () => {
    setCustomAmount(balance);
    if (betConfirmation) {
        const { amount, potentialPayout } = calculatePayouts(betConfirmation.type, 1, balance);
        setBetConfirmation(prev => prev ? { ...prev, amount, potentialPayout } : null);
    }
  };

  const handleConfirmBet = () => {
    if (!betConfirmation || isBettingClosed) return;
    if (balance < betConfirmation.amount) {
      alert("Insufficient balance!");
      return;
    }
    onBet({ selection: betConfirmation.type, amount: betConfirmation.amount });
    setBetConfirmation(null);
    setSelectedMultiplier(1);
    setCustomAmount(null);
  };

  useEffect(() => {
    if (triggerWinLossAnimation && betGridRef.current) {
      const element = betGridRef.current;
      const animationClass = lastProfit > 0 ? 'animate-win-glow' : 'animate-loss-flash';
      element.classList.add(animationClass);
      const timer = setTimeout(() => {
        element.classList.remove(animationClass);
        onWinLossAnimationComplete();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [triggerWinLossAnimation, lastProfit, onWinLossAnimationComplete]);

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4 mb-2">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all">❮</button>
        <div className="flex flex-col">
          <h2 className="text-xl font-bold font-orbitron">Win Go</h2>
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/20 w-fit">30sec Lightning</span>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#1e2330] to-[#11131a] rounded-[2rem] p-6 border border-white/5 shadow-2xl flex justify-between items-center">
        <div>
          <p className="text-[10px] font-black text-gray-500 uppercase">Period ID</p>
          <p className="text-lg font-black font-mono tracking-tighter">{period}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-gray-500 uppercase">Count Down</p>
          <div className="flex gap-1 text-2xl font-black font-orbitron text-blue-500">
            <span>{timer.m}</span><span>:</span><span>{timer.s}</span>
          </div>
        </div>
      </div>

      {isBettingClosed && (
        <div className="text-center py-2 text-sm font-black text-red-500 uppercase tracking-widest animate-pulse">
          BETTING CLOSED
        </div>
      )}

      {/* Removed 1min, 3min, 5min mode buttons as requested */}

      <div ref={betGridRef} className="bg-[#1e2330] rounded-[2.5rem] p-6 space-y-6 border border-white/5 shadow-2xl">
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => handleBetSelection(ColorType.GREEN, 'Green')} disabled={isBettingClosed} className={`py-4 rounded-2xl font-black text-xs uppercase shadow-lg shadow-green-900/30 ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-green-600'}`}>Green</button>
          <button onClick={() => handleBetSelection(ColorType.VIOLET, 'Violet')} disabled={isBettingClosed} className={`py-4 rounded-2xl font-black text-xs uppercase shadow-lg shadow-purple-900/30 ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-purple-600'}`}>Violet</button>
          <button onClick={() => handleBetSelection(ColorType.RED, 'Red')} disabled={isBettingClosed} className={`py-4 rounded-2xl font-black text-xs uppercase shadow-lg shadow-red-900/30 ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-red-600'}`}>Red</button>
        </div>

        <div className="bg-black/20 p-4 rounded-3xl grid grid-cols-5 gap-3">
          {[0,1,2,3,4,5,6,7,8,9].map(n => (
            <button key={n} onClick={() => handleBetSelection(n, `Number ${n}`)} disabled={isBettingClosed} className={`aspect-square rounded-2xl flex items-center justify-center font-black text-lg border border-white/5 ${n%2===0 ? 'bg-red-600' : 'bg-green-600'} ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : ''}`}>
              {n}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => handleBetSelection('Big', 'Big')} disabled={isBettingClosed} className={`py-4 rounded-2xl font-black text-sm uppercase shadow-lg shadow-orange-900/30 ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-orange-500'}`}>Big</button>
          <button onClick={() => handleBetSelection('Small', 'Small')} disabled={isBettingClosed} className={`py-4 rounded-2xl font-black text-sm uppercase shadow-lg shadow-blue-900/30 ${isBettingClosed ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-600'}`}>Small</button>
        </div>
      </div>

      <MiniHistory results={results} userBets={userBets} gameName="WinGo" />

      {betConfirmation && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80">
          <div className="w-full max-w-md bg-[#242938] rounded-t-[3rem] p-8 animate-in slide-in-from-bottom duration-300 glass-morphism border-t border-white/10">
            <h3 className="text-2xl font-black font-orbitron mb-6 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Confirm Bet</h3>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Your Selection</p>
                <p className="text-xl font-black text-blue-400">{betConfirmation.label}</p>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Multiplier</p>
                <div className="grid grid-cols-6 gap-2">
                  {[1, 5, 10, 50, 100].map(m => (
                    <button key={m} onClick={() => handleMultiplierSelect(m)} disabled={isBettingClosed} className={`py-2 px-3 rounded-xl font-black text-xs ${selectedMultiplier === m && !customAmount ? 'bg-blue-600 border border-blue-400' : 'bg-white/5 text-gray-400'} ${isBettingClosed ? 'opacity-50 cursor-not-allowed' : ''}`}>{m}x</button>
                  ))}
                  <button onClick={handleAllIn} disabled={isBettingClosed} className={`py-2 px-3 rounded-xl font-black text-xs ${customAmount === balance ? 'bg-red-600 border-white' : 'bg-gradient-to-tr from-yellow-600 to-red-600 text-white'} ${isBettingClosed ? 'opacity-50 cursor-not-allowed' : ''}`}>ALL</button>
                </div>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Bet Amount</p>
                <p className="text-xl font-black font-orbitron text-yellow-500">🪙 {betConfirmation.amount.toLocaleString()}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">Potential Payout</p>
                <p className="text-xl font-black font-orbitron text-green-500">🪙 {betConfirmation.potentialPayout.toLocaleString()}</p>
              </div>
            </div>
            <button 
              onClick={handleConfirmBet} 
              disabled={balance < betConfirmation.amount || isBettingClosed}
              className={`w-full py-5 rounded-3xl font-black text-lg uppercase shadow-xl transition-all active:scale-95 ${
                balance < betConfirmation.amount || isBettingClosed
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed border border-white/10' 
                  : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-green-900/40 border border-green-400/20'
              }`}
            >
              {isBettingClosed ? 'Betting Closed' : balance < betConfirmation.amount ? 'Insufficient Balance' : `Confirm Bet 🪙 ${betConfirmation.amount.toLocaleString()}`}
            </button>
            <button onClick={() => setBetConfirmation(null)} className="w-full mt-4 py-3 text-gray-500 font-bold uppercase text-[10px] hover:text-white transition-colors">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WinGoGame;
