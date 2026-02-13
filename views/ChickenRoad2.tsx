
import React, { useState, useCallback, useEffect } from 'react';
import MiniHistory from '../components/MiniHistory.tsx';
import { UserBet, GameType } from '../types.ts';

interface ChickenRoad2Props {
  balance: number;
  onBet: (data: any) => string | null;
  onWin: (id: string, amount: number) => void;
  userBets: UserBet[];
  onBack: () => void;
}

const LANES_COUNT = 7;
const SPOTS_PER_LANE = 3;
const MULTIPLIERS = [1.4, 2.0, 3.0, 4.5, 7.0, 12.0, 25.0];

const ChickenRoad2: React.FC<ChickenRoad2Props> = ({ balance, onBet, onWin, userBets, onBack }) => {
  const [bet, setBet] = useState(10);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBetId, setActiveBetId] = useState<string | null>(null);
  const [currentLane, setCurrentLane] = useState(0); // 0 to 6
  const [roadLayout, setRoadLayout] = useState<number[]>([]); // Danger spot index per lane
  const [revealed, setRevealed] = useState<{lane: number, spot: number}[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [isCashedOut, setIsCashedOut] = useState(false);

  // Generate a random layout for the road (1 danger spot per lane)
  const generateLayout = useCallback(() => {
    const layout: number[] = [];
    for (let i = 0; i < LANES_COUNT; i++) {
      layout.push(Math.floor(Math.random() * SPOTS_PER_LANE));
    }
    return layout;
  }, []);

  const startGame = () => {
    if (balance < bet) {
      alert("Insufficient balance!");
      return;
    }
    const id = onBet({ selection: 'Road Crossing', amount: bet, game: GameType.CHICKEN_ROAD_2, period: 'Global' });
    if (id) {
      setActiveBetId(id);
      setRoadLayout(generateLayout());
      setRevealed([]);
      setCurrentLane(0);
      setGameOver(false);
      setIsCashedOut(false);
      setIsPlaying(true);
    }
  };

  const handleSpotClick = (laneIdx: number, spotIdx: number) => {
    if (!isPlaying || gameOver || isCashedOut || laneIdx !== currentLane) return;

    // Record the attempt
    setRevealed(prev => [...prev, { lane: laneIdx, spot: spotIdx }]);

    if (roadLayout[laneIdx] === spotIdx) {
      // Hit by a car!
      setGameOver(true);
      setIsPlaying(false);
      if (activeBetId) onWin(activeBetId, 0);
    } else {
      // Safe move
      if (currentLane === LANES_COUNT - 1) {
        // Reached the end of the road!
        const winAmount = bet * MULTIPLIERS[LANES_COUNT - 1];
        if (activeBetId) onWin(activeBetId, winAmount);
        setIsCashedOut(true);
        setIsPlaying(false);
        // Show success
      } else {
        // Move to next lane
        setCurrentLane(prev => prev + 1);
      }
    }
  };

  const cashOut = () => {
    if (!isPlaying || currentLane === 0 || gameOver || !activeBetId) return;
    const winAmount = bet * MULTIPLIERS[currentLane - 1];
    onWin(activeBetId, winAmount);
    setIsCashedOut(true);
    setIsPlaying(false);
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24 flex flex-col min-h-full">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-xl active:scale-90 transition-all border border-white/5">❮</button>
        <div className="flex-1">
          <h2 className="text-xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-500">Chicken Road 2</h2>
          <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">Cross the lanes, avoid the crash</p>
        </div>
      </div>

      {/* The Road View */}
      <div className="bg-[#0a0c10] rounded-[2.5rem] p-4 border border-white/5 shadow-2xl relative overflow-hidden flex flex-col-reverse gap-2 flex-1">
        {/* Decorative Grid markings */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="h-full w-full bg-[repeating-linear-gradient(90deg,transparent,transparent_32%,rgba(255,255,255,0.1)_33%)]"></div>
        </div>

        {Array.from({ length: LANES_COUNT }).map((_, laneIdx) => {
          const isCurrent = currentLane === laneIdx && isPlaying && !gameOver;
          const isPassed = currentLane > laneIdx || (isCashedOut && currentLane >= laneIdx);

          return (
            <div 
              key={laneIdx} 
              className={`h-16 flex gap-2 transition-all duration-500 relative rounded-xl px-2 items-center ${
                isCurrent ? 'bg-blue-500/10 border border-blue-500/20 z-10' : ''
              }`}
            >
              {/* Lane Indicator */}
              <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-8 flex flex-col items-center">
                 <span className={`text-[8px] font-black font-orbitron ${isCurrent ? 'text-blue-400' : 'text-gray-600'}`}>L{laneIdx + 1}</span>
              </div>

              {Array.from({ length: SPOTS_PER_LANE }).map((_, spotIdx) => {
                const step = revealed.find(r => r.lane === laneIdx && r.spot === spotIdx);
                const isDanger = roadLayout[laneIdx] === spotIdx;
                
                return (
                  <button
                    key={spotIdx}
                    onClick={() => handleSpotClick(laneIdx, spotIdx)}
                    disabled={!isPlaying || !isCurrent || gameOver}
                    className={`flex-1 h-12 rounded-2xl flex items-center justify-center text-2xl transition-all duration-300 border relative overflow-hidden ${
                      step 
                        ? (isDanger ? 'bg-red-600 border-red-400 shadow-[0_0_20px_rgba(239,68,68,0.5)] animate-shake' : 'bg-green-600 border-green-400 shadow-[0_0_15px_rgba(34,197,94,0.3)] scale-105') 
                        : (isCurrent ? 'bg-[#1e2330] border-blue-500/40 hover:bg-blue-500/20' : 'bg-white/5 border-transparent opacity-20')
                    }`}
                  >
                    {step && (isDanger ? '🚗' : '🐔')}
                    {isCurrent && !step && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping"></div>}
                  </button>
                );
              })}

              <div className="w-14 flex flex-col items-center justify-center border-l border-white/5 pl-2">
                 <span className={`text-[10px] font-black ${isPassed ? 'text-green-500' : isCurrent ? 'text-blue-400' : 'text-gray-700'}`}>
                   {MULTIPLIERS[laneIdx]}x
                 </span>
              </div>
            </div>
          );
        })}

        {/* Start Line */}
        <div className="h-8 bg-gradient-to-t from-gray-900 to-transparent flex items-center justify-center">
           <div className="w-full h-[2px] bg-[repeating-linear-gradient(90deg,white,white_10px,transparent_10px,transparent_20px)] opacity-20"></div>
        </div>

        {/* Finish Line */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-yellow-500/10 to-transparent flex flex-col items-center justify-center border-b border-yellow-500/20">
           <span className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.5em] animate-pulse">FINISH LINE</span>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 space-y-4 shadow-2xl">
        <div className="flex justify-between items-center bg-black/40 p-4 rounded-3xl border border-white/5">
           <button 
             onClick={() => setBet(Math.max(10, bet - 10))} 
             disabled={isPlaying} 
             className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 transition-all ${isPlaying ? 'opacity-30' : ''}`}
           >
             -
           </button>
           <div className="text-center">
              <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Bet Selection</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black font-orbitron text-yellow-500">🪙 {bet}</span>
                <button 
                  onClick={() => setBet(balance)} 
                  disabled={isPlaying} 
                  className="bg-red-600/20 text-red-500 text-[8px] font-black px-2 py-1 rounded border border-red-500/30 active:scale-90"
                >
                  MAX
                </button>
              </div>
           </div>
           <button 
             onClick={() => setBet(bet + 10)} 
             disabled={isPlaying} 
             className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-xl active:scale-90 transition-all ${isPlaying ? 'opacity-30' : ''}`}
           >
             +
           </button>
        </div>

        {!isPlaying ? (
          <button 
            onClick={startGame} 
            className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[2rem] font-black text-lg uppercase shadow-xl active:scale-95 transition-all border border-white/10"
          >
            Enter the Road
          </button>
        ) : (
          <div className="flex flex-col gap-3">
            <button 
              onClick={cashOut} 
              disabled={currentLane === 0 || gameOver} 
              className={`w-full py-5 rounded-[2rem] font-black text-lg uppercase shadow-xl transition-all active:scale-95 ${
                currentLane === 0 || gameOver 
                  ? 'bg-gray-800 text-gray-500 border border-white/5' 
                  : 'bg-gradient-to-r from-yellow-500 to-orange-500 text-black border border-yellow-400'
              }`}
            >
              {currentLane === 0 ? 'Pick a Spot' : `Cash Out 🪙 ${(bet * MULTIPLIERS[currentLane - 1]).toFixed(0)}`}
            </button>
            
            {gameOver && (
              <button 
                onClick={() => setIsPlaying(false)}
                className="w-full py-3 bg-red-600/10 text-red-500 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-red-500/20"
              >
                Game Over - Try Again
              </button>
            )}
            
            {isCashedOut && (
              <button 
                onClick={() => setIsPlaying(false)}
                className="w-full py-3 bg-green-600/10 text-green-500 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-green-500/20"
              >
                Victory! Start New Round
              </button>
            )}
          </div>
        )}
      </div>

      <MiniHistory userBets={userBets} gameName="Chicken Road 2" />

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake { animation: shake 0.15s ease-in-out infinite; }
      ` }} />
    </div>
  );
};

export default ChickenRoad2;
