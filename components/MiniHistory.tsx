
import React, { useState } from 'react';
import { GameResult, UserBet, ColorType } from '../types.ts';
import { COLOR_CONFIG } from '../constants.tsx';

interface MiniHistoryProps {
  results?: GameResult[];
  userBets: UserBet[];
  gameName: string;
}

const MiniHistory: React.FC<MiniHistoryProps> = ({ results = [], userBets, gameName }) => {
  const [activeTab, setActiveTab] = useState<'GameHistory' | 'MyBets'>('GameHistory');

  const getSelectionDisplay = (selection: any) => {
    if (typeof selection === 'number') {
      return <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] font-black font-orbitron border border-white/5">{selection}</span>;
    }
    if (selection === 'Big' || selection === 'Small') {
      return (
        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
          selection === 'Big' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'
        }`}>
          {selection}
        </span>
      );
    }
    if (COLOR_CONFIG[selection as keyof typeof COLOR_CONFIG]) {
        return <div className={`w-3 h-3 rounded-full ${COLOR_CONFIG[selection as keyof typeof COLOR_CONFIG].bg}`} />;
    }
    return <span className="text-[10px] font-black text-gray-400 uppercase">{String(selection)}</span>;
  };

  return (
    <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom duration-700">
      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
        <button 
          onClick={() => setActiveTab('GameHistory')}
          className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'GameHistory' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500'
          }`}
        >
          Game History
        </button>
        <button 
          onClick={() => setActiveTab('MyBets')}
          className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'MyBets' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500'
          }`}
        >
          My Bets
        </button>
      </div>

      <div className="bg-[#1e2330] rounded-3xl border border-white/5 overflow-hidden shadow-2xl">
        {activeTab === 'GameHistory' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-black/20">
                <tr>
                  <th className="px-4 py-3 text-[8px] font-black text-gray-500 uppercase">Period</th>
                  <th className="px-4 py-3 text-[8px] font-black text-gray-500 uppercase">Result</th>
                  <th className="px-4 py-3 text-[8px] font-black text-gray-500 uppercase">Outcome</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {results.length > 0 ? results.slice(0, 15).map((res) => (
                  <tr key={res.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-[10px] font-mono text-gray-400">{res.period}</td>
                    <td className="px-4 py-3 text-sm font-black font-orbitron text-white">{res.number}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {res.colors?.map(c => (
                          <div key={c} className={`w-3 h-3 rounded-full ${COLOR_CONFIG[c as keyof typeof COLOR_CONFIG]?.bg || 'bg-gray-500'}`} />
                        ))}
                        {res.bigSmall && (
                           <span className={`text-[8px] font-black uppercase px-1 rounded ${res.bigSmall === 'Big' ? 'text-orange-400 bg-orange-400/10' : 'text-blue-400 bg-blue-400/10'}`}>
                             {res.bigSmall[0]}
                           </span>
                        )}
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-10 text-center opacity-30 text-[10px] font-black uppercase tracking-widest">
                      No Records Available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {userBets.length > 0 ? userBets.slice(0, 15).map((bet) => (
              <div key={bet.id} className="p-4 flex justify-between items-center hover:bg-white/[0.02]">
                <div className="space-y-1">
                   <p className="text-[8px] font-black text-gray-500 uppercase tracking-tighter">ID: {bet.id}</p>
                   <div className="flex items-center gap-2">
                     {getSelectionDisplay(bet.selection)}
                     <span className="text-[10px] font-black text-white">🪙 {bet.amount}</span>
                   </div>
                </div>
                <div className="text-right">
                   {bet.status === 'Win' ? (
                     <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">+🪙 {bet.payout?.toFixed(0)}</p>
                   ) : bet.status === 'Loss' ? (
                     <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Lost</p>
                   ) : (
                     <p className="text-[10px] font-black text-yellow-500 uppercase tracking-widest animate-pulse">Pending</p>
                   )}
                   <p className="text-[7px] text-gray-600 uppercase font-bold">{new Date(bet.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            )) : (
              <div className="p-10 text-center opacity-30 text-[10px] font-black uppercase tracking-widest">
                No Stakes Placed
              </div>
            )}
          </div>
        )}
      </div>
      <p className="text-center text-[8px] text-gray-600 font-black uppercase tracking-widest">History synchronized with RITIK CLUB server</p>
    </div>
  );
};

export default MiniHistory;
