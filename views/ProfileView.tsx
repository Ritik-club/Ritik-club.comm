
import React, { useState, useMemo } from 'react';
import { UserState, Tab } from '../types.ts';
import { VIP_LEVELS } from '../constants.tsx';
import AIGenerationView from './AIGenerationView.tsx';

interface ProfileViewProps { 
  user: UserState; 
  setTab: (tab: Tab) => void; 
  onUpdateUser: (updatedUser: UserState) => void;
  onRedeemGiftCode: (code: string) => void; 
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, setTab, onUpdateUser, onRedeemGiftCode }) => {
  const [showAIGen, setShowAIGen] = useState(false);
  const [showGiftCodeInput, setShowGiftCodeInput] = useState(false);
  const [giftCode, setGiftCode] = useState('');

  const vipInfo = useMemo(() => {
    const currentVip = VIP_LEVELS.find(v => v.level === user.vipLevel) || VIP_LEVELS[0];
    const nextVip = VIP_LEVELS.find(v => v.level === user.vipLevel + 1);
    if (!nextVip) return { currentVip, nextVip: null, progress: 100, needed: 0 };
    const range = nextVip.expNeeded - currentVip.expNeeded;
    const currentVal = Math.max(0, user.totalTurnover - currentVip.expNeeded);
    const progress = Math.min(100, (currentVal / range) * 100);
    const needed = nextVip.expNeeded - user.totalTurnover;
    return { currentVip, nextVip, progress, needed };
  }, [user.vipLevel, user.totalTurnover]);

  const handleShare = () => {
    const shareText = `🚀 Join RITIK CLUB! Play the best color prediction and mini-games. Use my referral code: ${user.referralCode} to get 🪙 21 Rupya bonus! 💎`;
    if (navigator.share) {
      navigator.share({
        title: 'Ritik Club Official',
        text: shareText,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText);
      alert("Referral link and code copied to clipboard! Share it with your friends.");
    }
  };

  if (showAIGen) {
    return (
      <div className="p-4 animate-in fade-in duration-500">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => setShowAIGen(false)} className="text-2xl w-10 h-10 flex items-center justify-center bg-white/5 rounded-full">❮</button>
          <h2 className="text-xl font-bold font-orbitron">AI Avatar Forge</h2>
        </div>
        <AIGenerationView onAvatarCreated={(url) => { onUpdateUser({ ...user, avatarUrl: url }); setShowAIGen(false); }} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 px-4 pt-8 animate-in fade-in duration-500">
      {/* Profile Header */}
      <div className="flex flex-col items-center">
        <div className="relative">
          <div className="absolute -inset-2 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-full blur-lg opacity-40 animate-pulse"></div>
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="Avatar" className="relative w-28 h-28 rounded-full object-cover border-4 border-[#11131a] shadow-2xl" />
          ) : (
            <div className="relative w-28 h-28 rounded-full bg-gradient-to-tr from-[#1e2330] to-[#11131a] flex items-center justify-center text-5xl border-4 border-[#11131a] shadow-2xl">👤</div>
          )}
          <button onClick={() => setShowAIGen(true)} className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center border-4 border-[#11131a] shadow-lg active:scale-90">✨</button>
        </div>
        <h2 className="mt-6 text-2xl font-black font-orbitron tracking-tight">{user.phone}</h2>
        <div className="mt-1 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20">
           <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">ID: {user.id}</span>
        </div>
      </div>

      {/* Referral Program Card */}
      <div className="bg-gradient-to-br from-indigo-900 via-blue-900 to-[#1e2330] rounded-[2.5rem] p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 text-5xl opacity-10 group-hover:scale-125 transition-transform duration-700">📣</div>
        <div className="relative z-10">
          <h3 className="text-xl font-black font-orbitron text-white mb-2">REFER & EARN</h3>
          <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest mb-6">Claim 5% commission on friends play</p>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1 bg-black/40 rounded-2xl p-4 border border-white/5">
              <p className="text-[8px] text-gray-500 uppercase font-black mb-1">My Invite Code</p>
              <p className="text-lg font-black font-mono text-white tracking-widest">{user.referralCode}</p>
            </div>
            <button onClick={handleShare} className="w-14 h-14 bg-white text-blue-900 rounded-2xl flex items-center justify-center text-2xl shadow-xl active:scale-90 transition-all">📤</button>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="text-center bg-white/5 rounded-2xl py-3 border border-white/5">
                <p className="text-[8px] text-gray-500 font-black uppercase">Total Invited</p>
                <p className="text-lg font-black font-orbitron">12</p>
             </div>
             <div className="text-center bg-white/5 rounded-2xl py-3 border border-white/5">
                <p className="text-[8px] text-gray-500 font-black uppercase">Earned</p>
                <p className="text-lg font-black font-orbitron text-green-400">🪙 1.2k</p>
             </div>
          </div>
        </div>
      </div>

      {/* VIP & Experience */}
      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 shadow-lg space-y-4">
        <div className="flex justify-between items-center">
           <h3 className="text-sm font-black font-orbitron text-yellow-500 uppercase tracking-widest">VIP Level: {vipInfo.currentVip.label}</h3>
           <span className="text-[9px] font-black text-gray-500">EXP: {user.totalTurnover.toLocaleString()}</span>
        </div>
        <div className="h-5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 p-1 relative">
           <div className="h-full bg-gradient-to-r from-yellow-600 via-amber-400 to-yellow-500 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.5)] transition-all duration-1000" style={{ width: `${vipInfo.progress}%` }}></div>
           <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[8px] font-black text-white mix-blend-difference">{vipInfo.progress.toFixed(0)}% to {vipInfo.nextVip?.label || 'MAX'}</span>
           </div>
        </div>
      </div>

      {/* Navigation Options */}
      <div className="bg-[#1e2330] rounded-[2.5rem] overflow-hidden divide-y divide-white/5 border border-white/5">
        <button onClick={() => setTab(Tab.WALLET)} className="w-full p-6 flex justify-between items-center text-xs font-black uppercase group active:bg-white/5">
          <span className="flex items-center gap-4">💰 <span className="text-gray-400 group-hover:text-white transition-colors tracking-widest">Withdrawal & Deposit</span></span>
          <span className="text-gray-600 group-hover:translate-x-1 transition-transform">❯</span>
        </button>
        <button onClick={() => setShowGiftCodeInput(!showGiftCodeInput)} className="w-full p-6 flex justify-between items-center text-xs font-black uppercase group active:bg-white/5">
          <span className="flex items-center gap-4">🧧 <span className="text-gray-400 group-hover:text-white transition-colors tracking-widest">Gift Code Redeem</span></span>
          <span className={`text-gray-600 transition-transform ${showGiftCodeInput ? 'rotate-90' : ''}`}>❯</span>
        </button>
        {showGiftCodeInput && (
          <div className="bg-black/40 p-6 animate-in slide-in-from-top duration-300 space-y-4">
             <input 
               type="text" 
               value={giftCode} 
               onChange={(e) => setGiftCode(e.target.value.toUpperCase())} 
               placeholder="PASTE CODE HERE" 
               className="w-full bg-[#11131a] border border-white/10 rounded-2xl py-4 px-6 text-sm font-black text-white uppercase text-center focus:ring-1 focus:ring-blue-500 outline-none" 
             />
             <button onClick={() => { if(giftCode) onRedeemGiftCode(giftCode); setGiftCode(''); }} className="w-full bg-blue-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-blue-900/20 active:scale-95 transition-all">Apply Code</button>
          </div>
        )}
      </div>

      {/* Logout */}
      <button 
        onClick={() => { localStorage.clear(); window.location.reload(); }} 
        className="w-full py-6 bg-red-600/10 text-red-500 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] border border-red-500/20 active:scale-95 transition-all"
      >
        Exit App Session
      </button>
      
      <div className="text-center space-y-1 opacity-40">
        <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Ritik Club Official Network</p>
        <p className="text-[7px] text-gray-600 font-bold">Ver 2.8.5 Stable • Global Server</p>
      </div>
    </div>
  );
};

export default ProfileView;
