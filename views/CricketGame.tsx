
import React, { useState, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface CricketGameProps {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  overrideNextRun: number | null;
  onSetOverrideNextRun: (run: number | null) => void;
  onBack: () => void;
}

const CricketGame: React.FC<CricketGameProps> = ({balance, onBet, onWin, userBets, overrideNextRun, onSetOverrideNextRun, onBack}) => {
  const [bet, setBet] = useState(10);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isDrawPhase, setIsDrawPhase] = useState(false);
  const [lastRun, setLastRun] = useState<number | null>(null);
  const [currentPeriod, setCurrentPeriod] = useState("");
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [myPrediction, setMyPrediction] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const periodDuration = 30000;
      const cycleTime = now % periodDuration;
      const bettingTime = 20000;
      const period = Math.floor(now / periodDuration).toString();
      setCurrentPeriod(period);

      if (cycleTime < bettingTime) {
        setIsDrawPhase(false);
        setTimeLeft(Math.ceil((bettingTime - cycleTime) / 1000));
        if (cycleTime < 500) {
           setActiveBetId(null);
           setMyPrediction(null);
        }
      } else {
        if (!isDrawPhase) {
          let hash = 0;
          const seed = period + "cricket_v1";
          for (let i = 0; i < seed.length; i++) {
            hash = ((hash << 5) - hash) + seed.charCodeAt(i);
            hash |= 0;
          }
          const deterministicRun = [0, 1, 2, 4, 6][Math.abs(hash) % 5];
          let actualRun = deterministicRun;
          if (overrideNextRun !== null) {
            actualRun = overrideNextRun;
            onSetOverrideNextRun(null);
          }
          setLastRun(actualRun);
          
          if (activeBetId && myPrediction !== null) {
            if (myPrediction === actualRun) {
              const mult = actualRun === 6 ? 6 : actualRun === 4 ? 4 : 2;
              onWin(activeBetId, bet * mult);
              alert(`Boundary! You predicted ${actualRun} runs. Won 🪙 ${bet * mult}`);
            } else {
              onWin(activeBetId, 0);
            }
          }
        }
        setIsDrawPhase(true);
        setTimeLeft(Math.ceil((periodDuration - cycleTime) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isDrawPhase, myPrediction, activeBetId, overrideNextRun, onSetOverrideNextRun, onWin, bet]);

  const placePrediction = (predict: number) => {
    if (!isDrawPhase && balance >= bet && !activeBetId) {
      const id = onBet({ selection: `Run ${predict}`, amount: bet, game: GameType.CRICKET, period: currentPeriod });
      if (id) {
          setActiveBetId(id);
          setMyPrediction(predict);
      }
    }
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all">❮</button>
        <h2 className="text-xl font-bold font-orbitron">Cricket</h2>
      </div>

      <div className="h-56 bg-gradient-to-br from-green-900 via-emerald-950 to-[#0a0c10] rounded-[2rem] border border-green-500/20 flex flex-col items-center justify-center relative overflow-hidden shadow-2xl">
        {isDrawPhase ? (
          <div className="text-center z-10 animate-in zoom-in duration-500">
            <span className="text-7xl">🏏</span>
            <p className="text-4xl font-black font-orbitron text-white mt-2">{lastRun} Runs</p>
          </div>
        ) : (
          <div className="text-center z-10">
            <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.3em] mb-2">Next Ball Starts In</p>
            <p className="text-6xl font-black font-orbitron text-white">{timeLeft}s</p>
          </div>
        )}
      </div>

      <div className="bg-[#1e2330] p-6 rounded-[2.5rem] border border-white/5 space-y-6 shadow-2xl">
        <div className="grid grid-cols-5 gap-2">
          {[0, 1, 2, 4, 6].map(run => (
            <button key={run} disabled={isDrawPhase || !!activeBetId} onClick={() => placePrediction(run)} className={`aspect-square rounded-2xl font-black text-xl transition-all border flex items-center justify-center ${myPrediction === run ? 'bg-green-600 border-green-400' : 'bg-white/5 border-white/5 text-gray-500 hover:text-white'}`}>
              {run}
            </button>
          ))}
        </div>
        <div className="flex justify-between items-center bg-black/40 p-4 rounded-2xl border border-white/5">
          <button onClick={() => setBet(Math.max(10, bet-10))} disabled={!!activeBetId} className={`w-10 h-10 bg-white/5 rounded-xl active:scale-90 transition-transform ${!!activeBetId ? 'opacity-30' : ''}`}>-</button>
          <div className="text-center">
            <p className="text-[8px] text-gray-600 uppercase font-black">Bet Amount</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-black font-orbitron text-yellow-500">🪙 {bet}</p>
              <button onClick={() => setBet(balance)} disabled={!!activeBetId} className="bg-red-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded border border-white/20 active:scale-90">ALL</button>
            </div>
          </div>
          <button onClick={() => setBet(bet+10)} disabled={!!activeBetId} className={`w-10 h-10 bg-white/5 rounded-xl active:scale-90 transition-transform ${!!activeBetId ? 'opacity-30' : ''}`}>+</button>
        </div>
      </div>

      <MiniHistory userBets={userBets} gameName="Cricket" />
    </div>
  );
};

export default CricketGame;
