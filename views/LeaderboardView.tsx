
import React from 'react';
import { UserState } from '../types.ts';

interface LeaderboardViewProps {
  members: Array<{ id: string; phone: string; totalTurnover: number }>;
  currentUser: UserState;
}

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ members, currentUser }) => {
  return (
    <div className="p-4 space-y-6 animate-in fade-in slide-in-from-bottom duration-500 pb-24">
      {/* Header Card */}
      <div className="bg-gradient-to-br from-blue-900 to-indigo-950 rounded-[2.5rem] p-8 border border-white/10 shadow-2xl relative overflow-hidden text-center">
         <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/20 blur-3xl"></div>
         <span className="text-6xl mb-4 block">🏆</span>
         <h2 className="text-3xl font-black font-orbitron italic tracking-tighter">LEADERBOARD</h2>
         <p className="text-[10px] text-blue-400 uppercase font-black tracking-widest mt-1">Real-Time Club Rankings</p>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-3 gap-3 items-end pt-4">
         {/* Rank 2 */}
         <div className="bg-[#1e2330] rounded-2xl p-3 border border-white/5 text-center relative h-32 flex flex-col justify-center">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-slate-400 rounded-full flex items-center justify-center text-xs font-black shadow-lg">2</div>
            <p className="text-[8px] font-black text-gray-500 uppercase truncate mt-2">{members[1]?.phone}</p>
            <p className="text-[10px] font-black font-orbitron text-white">🪙 {members[1]?.totalTurnover.toLocaleString()}</p>
         </div>
         {/* Rank 1 */}
         <div className="bg-gradient-to-t from-yellow-900/40 to-[#1e2330] rounded-3xl p-4 border-2 border-yellow-500/20 text-center relative h-40 flex flex-col justify-center shadow-xl shadow-yellow-900/20 scale-110">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center text-xl shadow-[0_0_20px_rgba(234,179,8,0.5)] border-4 border-[#11131a]">👑</div>
            <p className="text-[10px] font-black text-yellow-500 uppercase truncate mt-2">{members[0]?.phone}</p>
            <p className="text-sm font-black font-orbitron text-white">🪙 {members[0]?.totalTurnover.toLocaleString()}</p>
         </div>
         {/* Rank 3 */}
         <div className="bg-[#1e2330] rounded-2xl p-3 border border-white/5 text-center relative h-28 flex flex-col justify-center">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-orange-800 rounded-full flex items-center justify-center text-xs font-black shadow-lg">3</div>
            <p className="text-[8px] font-black text-gray-500 uppercase truncate mt-2">{members[2]?.phone}</p>
            <p className="text-[10px] font-black font-orbitron text-white">🪙 {members[2]?.totalTurnover.toLocaleString()}</p>
         </div>
      </div>

      {/* List View */}
      <div className="bg-[#1e2330] rounded-[2rem] border border-white/5 overflow-hidden shadow-xl">
         <div className="px-6 py-4 bg-black/20 border-b border-white/5">
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Global Top Seekers</h3>
         </div>
         <div className="divide-y divide-white/5">
            {members.slice(3).map((m, i) => (
               <div key={m.id} className={`flex items-center justify-between p-5 ${m.id === currentUser.id ? 'bg-blue-600/10' : ''}`}>
                  <div className="flex items-center gap-4">
                     <span className="text-[10px] font-black font-mono text-gray-600">#{i + 4}</span>
                     <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-white/5">👤</div>
                     <div>
                        <p className="text-xs font-black text-white">{m.phone} {m.id === currentUser.id && <span className="text-[8px] bg-blue-600 px-1 rounded">YOU</span>}</p>
                        <p className="text-[8px] text-gray-500 uppercase font-bold tracking-tighter">Turnover Member</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className="text-xs font-black font-orbitron text-white">🪙 {m.totalTurnover.toLocaleString()}</p>
                     <p className="text-[7px] text-gray-600 font-bold uppercase">Lifetime Score</p>
                  </div>
               </div>
            ))}
         </div>
      </div>

      <p className="text-center text-[8px] text-gray-600 font-black uppercase tracking-[0.3em]">Leaderboard resets every month</p>
    </div>
  );
};

export default LeaderboardView;
