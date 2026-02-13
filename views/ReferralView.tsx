
import React, { useState } from 'react';
import { UserState } from '../types.ts';

interface ReferralViewProps {
  user: UserState;
}

const ReferralView: React.FC<ReferralViewProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'Stats' | 'Rules'>('Stats');

  const referralLink = `${window.location.origin}?ref=${user.referralCode}`;

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    alert("Referral link copied!");
  };

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="bg-gradient-to-br from-[#1e2330] to-[#11131a] rounded-[2.5rem] p-8 text-center border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
        <span className="text-5xl block mb-4">📢</span>
        <h2 className="text-2xl font-black font-orbitron text-white">REFER & EARN</h2>
        <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-2">Unlimited Multi-Level Commission</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1e2330] p-6 rounded-3xl border border-white/5 shadow-xl">
           <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Total Commission</p>
           <p className="text-xl font-black font-orbitron text-green-500">🪙 0.00</p>
        </div>
        <div className="bg-[#1e2330] p-6 rounded-3xl border border-white/5 shadow-xl">
           <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Direct Invites</p>
           <p className="text-xl font-black font-orbitron text-white">12</p>
        </div>
      </div>

      {/* Invitation Link Section */}
      <div className="bg-[#1e2330] rounded-3xl p-6 border border-white/5 space-y-4">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">My Referral Link</p>
        <div className="flex gap-2">
           <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl py-4 px-4 overflow-hidden">
              <p className="text-[10px] text-gray-400 truncate font-mono">{referralLink}</p>
           </div>
           <button onClick={copyLink} className="bg-blue-600 px-6 rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-blue-900/20 active:scale-95 transition-all">Copy</button>
        </div>
        <div className="flex items-center gap-4 bg-blue-500/5 p-4 rounded-2xl border border-blue-500/10">
           <div className="text-2xl">🔗</div>
           <div>
              <p className="text-[10px] font-black text-white uppercase">Invite Code: {user.referralCode}</p>
              <p className="text-[8px] text-gray-500 mt-1">Share this with friends to earn rebate on every game they play.</p>
           </div>
        </div>
      </div>

      {/* Multi-Level Dashboard */}
      <div className="bg-[#1e2330] rounded-3xl border border-white/5 overflow-hidden">
        <div className="flex p-1 bg-black/20">
           <button onClick={() => setActiveTab('Stats')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${activeTab === 'Stats' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500'}`}>My Network</button>
           <button onClick={() => setActiveTab('Rules')} className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${activeTab === 'Rules' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500'}`}>Rebate Rules</button>
        </div>

        {activeTab === 'Stats' ? (
          <div className="divide-y divide-white/5 p-4 space-y-4">
             <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-white">LEVEL 1 (Direct)</p>
                   <p className="text-[8px] text-gray-500 uppercase">Commission: 0.6%</p>
                </div>
                <p className="text-sm font-black text-blue-400">🪙 0.00</p>
             </div>
             <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-white">LEVEL 2</p>
                   <p className="text-[8px] text-gray-500 uppercase">Commission: 0.3%</p>
                </div>
                <p className="text-sm font-black text-blue-400">🪙 0.00</p>
             </div>
             <div className="flex justify-between items-center bg-black/20 p-4 rounded-2xl">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-white">LEVEL 3</p>
                   <p className="text-[8px] text-gray-500 uppercase">Commission: 0.1%</p>
                </div>
                <p className="text-sm font-black text-blue-400">🪙 0.00</p>
             </div>
          </div>
        ) : (
          <div className="p-6 space-y-4">
             <div className="space-y-2">
                <p className="text-xs font-black text-white uppercase">How it works?</p>
                <p className="text-[10px] text-gray-400 leading-relaxed">When your friend plays a game, you receive a percentage of their total turnover as commission. This happens instantly and can be withdrawn directly.</p>
             </div>
             <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                <ul className="text-[9px] text-gray-500 space-y-2 uppercase font-bold">
                   <li className="flex justify-between"><span>Direct Refer (L1)</span> <span className="text-blue-400">0.6%</span></li>
                   <li className="flex justify-between"><span>Sub-Refer (L2)</span> <span className="text-blue-400">0.3%</span></li>
                   <li className="flex justify-between"><span>Sub-Refer (L3)</span> <span className="text-blue-400">0.1%</span></li>
                </ul>
             </div>
          </div>
        )}
      </div>

      <div className="text-center">
         <p className="text-[8px] text-gray-600 font-black uppercase tracking-[0.4em]">Official Ritik Club Network</p>
      </div>
    </div>
  );
};

export default ReferralView;
