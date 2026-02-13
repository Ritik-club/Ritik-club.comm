
import React, { useState } from 'react';
import { GameType, UserState } from '../types.ts';

interface HomeViewProps {
  user: UserState;
  onSelectGame: (game: GameType) => void;
  notice?: string;
}

const HomeView: React.FC<HomeViewProps> = ({ user, onSelectGame, notice }) => {
  const [activeCategory, setActiveCategory] = useState("Lottery");
  const [showDepositPopup, setShowDepositPopup] = useState(false);
  const categories = ["Lottery", "Mini Games", "Casino", "Slots", "PVC", "Sports"];
  
  const gameMap: Record<string, any[]> = {
    "Lottery": [
      { id: GameType.WINGO, name: 'Win Go', sub: 'Color & Number', icon: '💎', color: 'from-orange-500 to-red-600' },
      { id: GameType.K3, name: 'K3 Lotre', sub: 'Dice Prediction', icon: '🎲', color: 'from-blue-500 to-indigo-600' },
      { id: GameType.D5, name: '5D Lotre', sub: 'Number Multiplier', icon: '🔢', color: 'from-purple-500 to-pink-600' },
      { id: GameType.TRX, name: 'TRX Win', sub: 'Block Hash Lottery', icon: '⛓️', color: 'from-red-500 to-rose-600' },
    ],
    "Mini Games": [
      { id: GameType.AVIA_MASTER, name: 'Avia Master', sub: 'Radar Flight', icon: '🛸', color: 'from-yellow-600 to-amber-900 border-2 border-yellow-500/50' },
      { id: GameType.AVIATOR, name: 'Aviator', sub: 'Infinite Plane', icon: '✈️', color: 'from-red-600 to-rose-700' },
      { id: GameType.MINES, name: 'Mines', sub: 'Diamond Hunt', icon: '💣', color: 'from-yellow-600 to-amber-700' },
      { id: GameType.CHICKEN_ROAD_2, name: 'Chicken Road 2', sub: 'Cross the lanes', icon: '🍗', color: 'from-orange-500 to-amber-600' },
      { id: GameType.PLINKO, name: 'Plinko', sub: 'Gravity Ball', icon: '🔵', color: 'from-green-500 to-emerald-600' },
    ],
    "Casino": [
      { id: GameType.DRAGON_TIGER, name: 'Dragon Tiger', sub: 'High Card Wins', icon: '🐉', color: 'from-yellow-700 to-red-800' },
      { id: GameType.VORTEX, name: 'Vortex', sub: 'Super Sonic Wheel', icon: '🌀', color: 'from-purple-600 to-fuchsia-700' },
    ],
    "Sports": [
      { id: GameType.CRICKET, name: 'Cricket', sub: 'Next Ball Prediction', icon: '🏏', color: 'from-green-600 to-emerald-700' },
    ]
  };

  const handleGameClick = (gameId: GameType) => {
    if (!user.hasDeposited) {
      setShowDepositPopup(true);
      return;
    }
    onSelectGame(gameId);
  };

  const currentGames = gameMap[activeCategory] || [];

  return (
    <div className="space-y-4 px-4 py-4 animate-in fade-in slide-in-from-bottom duration-500">
      {/* Banner */}
      <div className="h-44 rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 p-6 flex flex-col justify-center relative overflow-hidden border border-white/10 shadow-2xl">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/20 blur-3xl rounded-full"></div>
        <h2 className="text-2xl font-black font-orbitron mb-2 relative z-10 leading-tight">LIVE WINNER<br/><span className="text-yellow-500 uppercase">RITIK CLUB</span></h2>
        <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] relative z-10">High Fidelity Simulation</p>
        <div className="mt-4 flex items-center gap-2 relative z-10">
           <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
           <span className="text-[9px] font-black text-green-400 uppercase tracking-widest">Global Protocol Active</span>
        </div>
      </div>

      {/* Global Notice Marquee */}
      <div className="bg-[#1e2330] py-2 px-4 rounded-2xl flex items-center gap-3 border border-white/5 shadow-inner overflow-hidden">
        <div className="flex-shrink-0 w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400">🔔</div>
        <div className="flex-1 overflow-hidden">
           <div className="whitespace-nowrap animate-[marquee_20s_linear_infinite] text-[10px] font-bold text-gray-300 uppercase tracking-widest">
             {notice} • Welcome {user.phone} • Join the official group for daily bonuses • Withdrawals processed within 10 minutes • 
           </div>
        </div>
      </div>

      {/* Categories Navigator */}
      <div className="sticky top-0 z-40 -mx-4 px-4 py-2 bg-[#11131a]/95 backdrop-blur-md border-b border-white/5">
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {categories.map((c, i) => (
            <button 
              key={i} 
              onClick={() => setActiveCategory(c)}
              className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap border transition-all ${activeCategory === c ? 'bg-blue-600 border-blue-400 shadow-lg text-white' : 'bg-white/5 border-white/5 text-gray-500'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Game Grid */}
      <div className="grid grid-cols-2 gap-4">
        {currentGames.map((g) => (
          <button 
            key={g.id}
            onClick={() => handleGameClick(g.id)}
            className={`bg-gradient-to-br ${g.color} p-4 rounded-3xl text-left border border-white/10 shadow-xl active:scale-95 transition-all group relative overflow-hidden h-40 flex flex-col justify-end`}
          >
            <div className="absolute top-4 right-4 text-4xl opacity-50 group-hover:scale-110 transition-transform">{g.icon}</div>
            <div className="relative z-10">
              <p className="text-sm font-black font-orbitron uppercase tracking-tighter leading-none text-white">{g.name}</p>
              <p className="text-[8px] font-bold text-white/70 uppercase mt-1 leading-tight">{g.sub}</p>
            </div>
            <div className="absolute bottom-2 right-4 text-[8px] font-black text-white/20 uppercase tracking-widest group-hover:text-white/40 transition-colors">Play Now</div>
          </button>
        ))}
      </div>

      {/* Deposit Required Popup */}
      {showDepositPopup && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-xs bg-[#1e2330] rounded-[2.5rem] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-4xl border border-red-500/20 shadow-inner">🔒</div>
            <div className="space-y-2">
              <h3 className="text-xl font-black font-orbitron text-white">Action Required</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-bold uppercase tracking-widest">First deposit ₹20 to open game</p>
            </div>
            <button 
              onClick={() => setShowDepositPopup(false)}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-900/40 active:scale-95 transition-all"
            >
              OK, I Understand
            </button>
          </div>
        </div>
      )}

      {/* Trust Badges */}
      <div className="grid grid-cols-3 gap-2 px-2 py-4">
         <div className="flex flex-col items-center gap-1 opacity-40">
            <span className="text-xl">🛡️</span>
            <span className="text-[7px] font-black uppercase text-gray-500">Secure</span>
         </div>
         <div className="flex flex-col items-center gap-1 opacity-40">
            <span className="text-xl">⚡</span>
            <span className="text-[7px] font-black uppercase text-gray-500">Fast Pay</span>
         </div>
         <div className="flex flex-col items-center gap-1 opacity-40">
            <span className="text-xl">💎</span>
            <span className="text-[7px] font-black uppercase text-gray-500">Fair Game</span>
         </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
};

export default HomeView;
