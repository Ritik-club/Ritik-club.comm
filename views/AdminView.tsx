
import React, { useState } from 'react';
import { Transaction, TransactionStatus, UserState, GiftCode } from '../types.ts';

interface AdminSectionProps {
  id: string;
  icon: string;
  title: string;
  color: string;
  expandedId: string | null;
  onToggle: (id: string | null) => void;
  children?: React.ReactNode;
}

const AdminSection: React.FC<AdminSectionProps> = ({ id, icon, title, color, expandedId, onToggle, children }) => {
  const isExpanded = expandedId === id;
  return (
    <div className="bg-[#1f263a] rounded-[2rem] overflow-hidden border border-white/5 shadow-xl transition-all duration-300">
      <button onClick={() => onToggle(isExpanded ? null : id)} className="w-full p-6 flex justify-between items-center text-xs font-black uppercase group">
        <span className="flex items-center gap-3">{icon} <span className={`${color} group-hover:text-white`}>{title}</span></span>
        <span className={`text-gray-600 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>❯</span>
      </button>
      {isExpanded && (
        <div className="bg-black/30 p-6 animate-in slide-in-from-top duration-300 space-y-5">
          {children}
        </div>
      )}
    </div>
  );
};

interface AdminViewProps {
  allUsers: UserState[];
  pendingDepositRequests: Transaction[];
  onProcessDeposit: (id: string, status: TransactionStatus) => void;
  pendingWithdrawalRequests: Transaction[];
  onProcessWithdrawal: (id: string, status: TransactionStatus) => void;
  onSetWinGoNumberOverride: (num: number | null) => void;
  onSetAviatorCrashOverride: (point: number | null) => void;
  onSetTRXDigitOverride: (digit: number | null) => void;
  onSetDTResultOverride: (res: string | null) => void;
  onSetPlinkoIndexOverride: (idx: number | null) => void;
  onSetK3DiceOverride: (dice: number[] | null) => void;
  onSet5DDigitsOverride: (digits: number[] | null) => void;
  onSetVortexResultOverride: (res: number | null) => void;
  onSetCricketRunOverride: (run: number | null) => void;
  onSetMinesLayoutOverride: (layout: number[] | null) => void;
  availableGiftCodes: GiftCode[];
  onCreateGiftCode: (code: string, coins: number) => void;
  onDeleteGiftCode: (code: string) => void;
  customGameLinks: {name: string, url: string}[];
  onAddGameLink: (name: string, url: string) => void;
  onDeleteGameLink: (url: string) => void;
}

const AdminView: React.FC<AdminViewProps> = (props) => {
  const { 
    allUsers, pendingDepositRequests, onProcessDeposit, pendingWithdrawalRequests, onProcessWithdrawal,
    onSetWinGoNumberOverride, onSetAviatorCrashOverride, onSetTRXDigitOverride, onSetDTResultOverride,
    onSetPlinkoIndexOverride, onSetK3DiceOverride, onSet5DDigitsOverride,
    onSetVortexResultOverride, onSetCricketRunOverride, onSetMinesLayoutOverride,
    availableGiftCodes, onCreateGiftCode, onDeleteGiftCode,
    customGameLinks, onAddGameLink, onDeleteGameLink
  } = props;

  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [giftInput, setGiftInput] = useState({ code: '', coins: '' });
  const [linkInput, setLinkInput] = useState({ name: '', url: '' });

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="bg-gradient-to-br from-[#1f263a] to-[#171d2b] rounded-[2.5rem] p-8 border border-white/5 text-center">
         <h2 className="text-xl font-black font-orbitron text-[#3e7eff] mb-2 tracking-widest">COMMAND CENTER</h2>
         <p className="text-[10px] text-gray-500 uppercase font-black">Ritik Club Official Admin</p>
         <div className="grid grid-cols-2 gap-4 mt-8">
            <div className="bg-black/40 p-4 rounded-3xl">
               <p className="text-[8px] text-gray-600 font-black uppercase mb-1">Total Users</p>
               <p className="text-lg font-black font-orbitron">{allUsers.length}</p>
            </div>
            <div className="bg-black/40 p-4 rounded-3xl">
               <p className="text-[8px] text-gray-600 font-black uppercase mb-1">Gift Active</p>
               <p className="text-lg font-black font-orbitron">{availableGiftCodes.length}</p>
            </div>
         </div>
      </div>

      <AdminSection id="wingo" icon="🌈" title="WinGo Control" color="text-orange-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-4">
            <p className="text-[9px] text-gray-500 uppercase font-black">Force Next Result (1 Min)</p>
            <div className="grid grid-cols-5 gap-2">
               {[0,1,2,3,4,5,6,7,8,9].map(n => (
                 <button key={n} onClick={() => { onSetWinGoNumberOverride(n); alert(`Next WinGo set to ${n}`); }} className="py-2.5 bg-orange-600/20 border border-orange-500/20 rounded-xl text-xs font-black">#{n}</button>
               ))}
            </div>
            <button onClick={() => onSetWinGoNumberOverride(null)} className="w-full py-2 bg-white/5 rounded-xl text-[9px] font-black uppercase">Clear Override</button>
         </div>
      </AdminSection>

      <AdminSection id="aviator" icon="✈️" title="Aviator Control" color="text-red-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-3">
            <p className="text-[9px] text-gray-500 uppercase font-black">Force Crash Point</p>
            <div className="flex gap-2">
               <input type="number" step="0.1" placeholder="e.g. 1.25" id="avia-p" className="flex-1 bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs" />
               <button onClick={() => { 
                 const val = parseFloat((document.getElementById('avia-p') as HTMLInputElement).value);
                 if (!isNaN(val)) { onSetAviatorCrashOverride(val); alert(`Aviator set to ${val}x`); }
               }} className="bg-red-600 px-4 rounded-xl text-[10px] font-black uppercase">Set</button>
            </div>
         </div>
      </AdminSection>

      <AdminSection id="trx" icon="⛓️" title="TRX Control" color="text-blue-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-3">
            <p className="text-[9px] text-gray-500 uppercase font-black">Force Ending Digit</p>
            <div className="grid grid-cols-5 gap-2">
               {[0,1,2,3,4,5,6,7,8,9].map(n => (
                 <button key={n} onClick={() => { onSetTRXDigitOverride(n); alert(`TRX set to ${n}`); }} className="py-2 bg-blue-600/20 border border-blue-500/20 rounded-xl text-xs font-black">#{n}</button>
               ))}
            </div>
         </div>
      </AdminSection>

      <AdminSection id="dt" icon="🐉" title="Dragon Tiger" color="text-yellow-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="grid grid-cols-3 gap-2">
            <button onClick={() => onSetDTResultOverride('Dragon')} className="py-3 bg-red-600/20 border border-red-500/20 rounded-xl text-[10px] font-black uppercase">Dragon</button>
            <button onClick={() => onSetDTResultOverride('Tie')} className="py-3 bg-green-600/20 border border-green-500/20 rounded-xl text-[10px] font-black uppercase">Tie</button>
            <button onClick={() => onSetDTResultOverride('Tiger')} className="py-3 bg-yellow-600/20 border border-yellow-500/20 rounded-xl text-[10px] font-black uppercase">Tiger</button>
         </div>
      </AdminSection>

      <AdminSection id="mines" icon="💣" title="Mines Control" color="text-yellow-600" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-3">
            <p className="text-[9px] text-gray-500 uppercase font-black">Force Mine Indices (comma separated 0-24)</p>
            <div className="flex gap-2">
               <input type="text" placeholder="e.g. 0,5,10" id="mines-layout" className="flex-1 bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs" />
               <button onClick={() => { 
                 const val = (document.getElementById('mines-layout') as HTMLInputElement).value.split(',').map(n => parseInt(n.trim()));
                 onSetMinesLayoutOverride(val); alert(`Mines forced to layout`); 
               }} className="bg-yellow-600 px-4 rounded-xl text-[10px] font-black uppercase">Set</button>
            </div>
         </div>
      </AdminSection>

      <AdminSection id="others" icon="🎲" title="K3 & 5D Control" color="text-indigo-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-4">
            <div>
               <p className="text-[9px] text-gray-500 uppercase font-black mb-1">K3 Dice (3 numbers)</p>
               <input type="text" placeholder="1,2,3" id="k3-dice" className="w-full bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs mb-2" />
               <button onClick={() => { onSetK3DiceOverride((document.getElementById('k3-dice') as HTMLInputElement).value.split(',').map(n => parseInt(n.trim()))); alert('K3 set'); }} className="w-full bg-indigo-600 py-2 rounded-xl text-[10px] font-black uppercase">Set K3</button>
            </div>
            <div>
               <p className="text-[9px] text-gray-500 uppercase font-black mb-1">5D Digits (5 numbers)</p>
               <input type="text" placeholder="0,0,0,0,0" id="5d-digits" className="w-full bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs mb-2" />
               <button onClick={() => { onSet5DDigitsOverride((document.getElementById('5d-digits') as HTMLInputElement).value.split(',').map(n => parseInt(n.trim()))); alert('5D set'); }} className="w-full bg-pink-600 py-2 rounded-xl text-[10px] font-black uppercase">Set 5D</button>
            </div>
         </div>
      </AdminSection>

      <AdminSection id="casual" icon="🌀" title="Casual Games Control" color="text-green-400" expandedId={expandedSection} onToggle={setExpandedSection}>
         <div className="space-y-4">
            <div>
               <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Vortex (Segment 0-9)</p>
               <input type="number" placeholder="Result Segment" id="vortex-res" className="w-full bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs mb-2" />
               <button onClick={() => { onSetVortexResultOverride(parseInt((document.getElementById('vortex-res') as HTMLInputElement).value)); alert('Vortex set'); }} className="w-full bg-green-600 py-2 rounded-xl text-[10px] font-black uppercase">Set Vortex</button>
            </div>
            <div>
               <p className="text-[9px] text-gray-500 uppercase font-black mb-1">Plinko (Slot 0-10)</p>
               <input type="number" placeholder="Slot Index" id="plinko-res" className="w-full bg-[#171d2b] border border-white/10 rounded-xl p-3 text-xs mb-2" />
               <button onClick={() => { onSetPlinkoIndexOverride(parseInt((document.getElementById('plinko-res') as HTMLInputElement).value)); alert('Plinko set'); }} className="w-full bg-blue-600 py-2 rounded-xl text-[10px] font-black uppercase">Set Plinko</button>
            </div>
         </div>
      </AdminSection>

      {/* Financial Section */}
      <div className="bg-[#1f263a] rounded-[2rem] p-6 border border-white/5 space-y-6">
         <h3 className="text-[10px] font-black uppercase text-[#3e7eff] tracking-widest">Pending Requests</h3>
         <div className="space-y-4">
            {pendingDepositRequests.map(req => (
              <div key={req.id} className="bg-black/20 p-4 rounded-3xl border border-white/5 space-y-3">
                 <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-black text-white">{allUsers.find(u=>u.id===req.userId)?.phone}</p>
                        <p className="text-[11px] text-green-500 font-bold">₹{req.amount} (🪙 {req.coins})</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => onProcessDeposit(req.id, 'Completed')} className="bg-green-600 px-4 py-2 rounded-xl text-[8px] font-black uppercase">Approve</button>
                        <button onClick={() => onProcessDeposit(req.id, 'Rejected')} className="bg-red-600/10 border border-red-500/20 px-4 py-2 rounded-xl text-[8px] font-black uppercase text-red-500">Deny</button>
                    </div>
                 </div>
                 <div className="bg-[#171d2b]/60 p-3 rounded-2xl border border-white/5 space-y-1">
                    <p className="text-[9px] text-gray-500 font-black uppercase">UTR: <span className="text-blue-400 font-mono">{req.utr}</span></p>
                    <p className="text-[9px] text-gray-500 font-black uppercase">User UPI: <span className="text-yellow-500 font-mono">{req.userUpiId}</span></p>
                 </div>
              </div>
            ))}
            
            {pendingWithdrawalRequests.map(req => (
              <div key={req.id} className="bg-black/20 p-4 rounded-3xl border border-white/5 space-y-3">
                 <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs font-black text-white">{allUsers.find(u=>u.id===req.userId)?.phone}</p>
                        <p className="text-[11px] text-red-400 font-black">🪙 {req.coins}</p>
                    </div>
                    <button onClick={() => onProcessWithdrawal(req.id, 'Completed')} className="bg-blue-600 px-4 py-2 rounded-xl text-[8px] font-black uppercase">Mark Paid</button>
                 </div>
                 <div className="bg-[#171d2b]/60 p-3 rounded-2xl border border-white/5">
                    <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Target UPI ID:</p>
                    <p className="text-[11px] font-mono text-green-400 font-black">{req.upiId}</p>
                 </div>
              </div>
            ))}
            
            {pendingDepositRequests.length === 0 && pendingWithdrawalRequests.length === 0 && (
              <p className="text-center py-4 text-[9px] text-gray-600 font-black uppercase">No pending actions</p>
            )}
         </div>
      </div>
    </div>
  );
};

export default AdminView;
