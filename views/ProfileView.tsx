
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
  const [giftInput, setGiftInput] = useState('');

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
      alert("Referral link copied!");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ritik_club_v2_session');
    window.location.reload();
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

      {/* Gift Code Redemption */}
      <div className="bg-[#1e2330] rounded-3xl p-6 border border-white/5 shadow-xl space-y-4">
        <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Claim Gift Bonus</h3>
        <div className="flex gap-2">
           <input 
             type="text" 
             placeholder="Enter Code" 
             value={giftInput} 
             onChange={e => setGiftInput(e.target.value.toUpperCase())}
             className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-4 text-xs font-black uppercase tracking-widest outline-none" 
           />
           <button 
             onClick={() => { onRedeemGiftCode(giftInput); setGiftInput(''); }}
             className="bg-green-600 px-6 rounded-2xl font-black text-[10px] uppercase shadow-lg shadow-green-900/20 active:scale-95 transition-all"
           >
             Redeem
           </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-900 via-blue-900 to-[#1e2330] rounded-[2.5rem] p-8 border border-white/10 shadow-2xl relative overflow-hidden group">
        <div className="relative z-10">
          <h3 className="text-xl font-black font-orbitron text-white mb-2">REFER & EARN</h3>
          <p className="text-[10px] text-blue-200 font-bold uppercase tracking-widest mb-6">Earn on friends play</p>
          <div className="flex items-center gap-4 mb-2">
            <div className="flex-1 bg-black/40 rounded-2xl p-4 border border-white/5">
              <p className="text-[8px] text-gray-500 uppercase font-black mb-1">My Invite Code</p>
              <p className="text-lg font-black font-mono text-white tracking-widest">{user.referralCode}</p>
            </div>
            <button onClick={handleShare} className="w-14 h-14 bg-white text-blue-900 rounded-2xl flex items-center justify-center text-2xl shadow-xl active:scale-90">📤</button>
          </div>
        </div>
      </div>

      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 shadow-lg space-y-4">
        <div className="flex justify-between items-center">
           <h3 className="text-sm font-black font-orbitron text-yellow-500 uppercase tracking-widest">VIP: {vipInfo.currentVip.label}</h3>
           <span className="text-[9px] font-black text-gray-500">EXP: {user.totalTurnover.toLocaleString()}</span>
        </div>
        <div className="h-5 w-full bg-black/40 rounded-full overflow-hidden border border-white/5 p-1 relative">
           <div className="h-full bg-gradient-to-r from-yellow-600 via-amber-400 to-yellow-500 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.5)] transition-all duration-1000" style={{ width: `${vipInfo.progress}%` }}></div>
        </div>
      </div>

      <button onClick={handleLogout} className="w-full py-6 bg-red-600/10 text-red-500 rounded-[2rem] font-black text-[10px] uppercase tracking-[0.3em] border border-red-500/20 active:scale-95 transition-all">Logout</button>
    </div>
  );
};

export default ProfileView;
