
import React, { useState } from 'react';
import { GameType, UserState } from '../types.ts';

interface HomeViewProps {
  user: UserState;
  onSelectGame: (game: GameType) => void;
  notice?: string;
  customLinks?: {name: string, url: string}[];
}

const HomeView: React.FC<HomeViewProps> = ({ user, onSelectGame, notice, customLinks = [] }) => {
  const [activeCategory, setActiveCategory] = useState("Popular");
  const [showDepositPopup, setShowDepositPopup] = useState(false);
  
  const categories = ["Popular", "Lotto", "Crash", "Casual", "Casino"];
  
  const gameMap: Record<string, any[]> = {
    "Popular": [
      { id: GameType.WINGO, name: 'Win Go 1Min', sub: 'Color Prediction', icon: '🌈', color: 'from-orange-600 to-rose-700' },
      { id: GameType.AVIATOR, name: 'Aviator', sub: 'Infinite High', icon: '✈️', color: 'from-red-600 to-rose-700' },
      { id: GameType.TRX, name: 'TRX Hash', sub: 'Instant Win', icon: '⛓️', color: 'from-blue-600 to-indigo-700' },
      { id: GameType.MINES, name: 'Mines', sub: 'Gold Hunter', icon: '💣', color: 'from-yellow-600 to-amber-700' },
    ],
    "Lotto": [
      { id: GameType.WINGO, name: 'Win Go 1Min', sub: 'Color Prediction', icon: '🌈', color: 'from-orange-600 to-rose-700' },
      { id: GameType.TRX, name: 'TRX Hash', sub: 'Instant Win', icon: '⛓️', color: 'from-blue-600 to-indigo-700' },
      { id: GameType.K3, name: 'K3 Lotre', sub: 'Dice Master', icon: '🎲', color: 'from-purple-600 to-indigo-700' },
      { id: GameType.D5, name: '5D Lotto', sub: 'Num Combo', icon: '🔢', color: 'from-pink-600 to-rose-700' },
    ],
    "Crash": [
      { id: GameType.AVIATOR, name: 'Aviator', sub: 'Infinite High', icon: '✈️', color: 'from-red-600 to-rose-700' },
      { id: GameType.CHICKEN_ROAD_2, name: 'Chicken Road', sub: 'Avoid Traffic', icon: '🍗', color: 'from-orange-500 to-amber-600' },
    ],
    "Casino": [
      { id: GameType.DRAGON_TIGER, name: 'Dragon Tiger', sub: 'Card War', icon: '🐉', color: 'from-yellow-700 to-red-800' },
      { id: GameType.VORTEX, name: 'Vortex', sub: 'Mega Wheel', icon: '🌀', color: 'from-indigo-600 to-purple-700' },
    ],
    "Casual": [
      { id: GameType.MINES, name: 'Mines', sub: 'Gold Hunter', icon: '💣', color: 'from-yellow-600 to-amber-700' },
      { id: GameType.PLINKO, name: 'Plinko', sub: 'Lucky Drops', icon: '🔵', color: 'from-green-500 to-emerald-600' },
      { id: GameType.CRICKET, name: 'Cricket', sub: 'World Cup', icon: '🏏', color: 'from-emerald-600 to-green-700' },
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
    <div className="space-y-4 px-4 py-4 animate-in fade-in duration-500">
      {/* Banner */}
      <div className="h-44 rounded-[2rem] bg-gradient-to-br from-[#1f263a] to-[#171d2b] p-6 flex flex-col justify-center relative overflow-hidden border border-white/5 shadow-2xl">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-[#3e7eff]/10 blur-3xl rounded-full"></div>
        <div className="z-10">
           <p className="text-[#3e7eff] font-black text-[10px] uppercase tracking-widest mb-1">Ritik Club Official</p>
           <h2 className="text-2xl font-black font-orbitron mb-2 leading-tight">WIN UP TO<br/><span className="text-yellow-500">₹1,00,000</span></h2>
           <button className="bg-[#3e7eff] px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95">Claim Bonus</button>
        </div>
      </div>

      {/* Marquee Notice */}
      <div className="bg-[#1f263a] py-3 px-4 rounded-2xl flex items-center gap-3 border border-white/5 shadow-inner overflow-hidden">
        <span className="flex-shrink-0 text-[#3e7eff]">🔔</span>
        <div className="flex-1 overflow-hidden">
           <div className="whitespace-nowrap animate-[marquee_25s_linear_infinite] text-[10px] font-bold text-gray-400 uppercase tracking-widest">
             {notice} • Welcome to Ritik Club • Fast Withdrawals • Join our Telegram for Gift Codes • 
           </div>
        </div>
      </div>

      {/* Admin Game Links */}
      {customLinks.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
           {customLinks.map((link, idx) => (
             <a key={idx} href={link.url} target="_blank" className="bg-[#1f263a] border border-white/5 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg flex-shrink-0 active:scale-95 transition-all">🔥 {link.name}</a>
           ))}
        </div>
      )}

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-2 sticky top-[60px] z-40 bg-[#171d2b]/95 backdrop-blur-sm -mx-4 px-4 border-b border-white/5">
        {categories.map((c) => (
          <button 
            key={c} 
            onClick={() => setActiveCategory(c)}
            className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
              activeCategory === c ? 'bg-[#3e7eff] border-[#3e7eff] text-white shadow-lg' : 'bg-[#1f263a] border-white/5 text-gray-500'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Game Grid - Casabet Style */}
      <div className="grid grid-cols-2 gap-4">
        {currentGames.map((g) => (
          <button 
            key={g.id}
            onClick={() => handleGameClick(g.id)}
            className={`bg-gradient-to-br ${g.color} p-5 rounded-[2.5rem] text-left border border-white/10 shadow-xl active:scale-95 transition-all group relative overflow-hidden h-44 flex flex-col justify-end`}
          >
            <div className="absolute top-4 right-4 text-5xl opacity-40 group-hover:scale-110 transition-transform">{g.icon}</div>
            <div className="relative z-10">
              <p className="text-sm font-black font-orbitron uppercase text-white tracking-tighter">{g.name}</p>
              <p className="text-[9px] font-bold text-white/60 uppercase mt-1">{g.sub}</p>
            </div>
            <div className="absolute bottom-4 right-6 bg-white/20 px-3 py-1 rounded-full text-[8px] font-black text-white uppercase backdrop-blur-sm">Play</div>
          </button>
        ))}
      </div>

      {showDepositPopup && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-8 animate-in fade-in duration-300">
          <div className="w-full max-w-xs bg-[#1f263a] rounded-[3rem] p-10 text-center space-y-6 border border-white/10 shadow-2xl">
            <div className="w-20 h-20 bg-[#3e7eff]/10 rounded-full flex items-center justify-center mx-auto text-4xl border border-[#3e7eff]/20">💰</div>
            <div>
               <h3 className="text-xl font-black font-orbitron mb-2">Wallet Empty</h3>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-relaxed">Please recharge minimum ₹20 to unlock world-class games.</p>
            </div>
            <button onClick={() => setShowDepositPopup(false)} className="w-full py-4 bg-[#3e7eff] rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Go to Wallet</button>
          </div>
        </div>
      )}

      <style>{`@keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }`}</style>
    </div>
  );
};

export default HomeView;
