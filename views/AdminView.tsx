
import React, { useState, useEffect } from 'react';
import { GameMode, Transaction, TransactionStatus, UserState, GiftCode, UserBet } from '../types.ts';

interface AdminViewProps {
  tdsPool: number;
  onRewardUser: (userId: string, amount: number) => void;
  leaderboardMembers: Array<{ id: string; phone: string; totalTurnover: number }>;
  
  overrideWinGoNumber: number | null;
  onSetWinGoNumberOverride: (num: number | null) => void;
  overrideAviatorCrash: number | null;
  onSetAviatorCrashOverride: (point: number | null) => void;
  aviatorPeriodData: { period: string; deterministicCrash: string };
  overrideCricketRun: number | null;
  onSetCricketRunOverride: (run: number | null) => void;
  cricketPeriodData: { period: string; deterministicRun: number };
  overrideVortexResult: number | null;
  onSetVortexResultOverride: (result: number | null) => void;
  vortexPeriodData: { period: string; deterministicResult: number };
  
  overrideK3Dice: number[] | null;
  onSetK3DiceOverride: (dice: number[] | null) => void;
  override5DDigits: number[] | null;
  onSet5DDigitsOverride: (digits: number[] | null) => void;
  overrideTRXDigit: number | null;
  onSetTRXDigitOverride: (digit: number | null) => void;
  overrideDTResult: string | null;
  onSetDTResultOverride: (result: string | null) => void;
  overridePlinkoIndex: number | null;
  onSetPlinkoIndexOverride: (index: number | null) => void;

  minesLayoutGenerator: (period: string, mineCount: number) => number[];
  chickenObstaclesGenerator: (period: string) => number[];

  pendingWithdrawalRequests: Transaction[];
  onProcessWithdrawal: (transactionId: string, status: TransactionStatus, message?: string) => void;
  pendingDepositRequests: Transaction[];
  onProcessDeposit: (transactionId: string, status: TransactionStatus, message?: string) => void;
  
  allUsers: Array<{ id: string; phone: string }>;
  onCreateGiftCode: (code: string, coins: number) => void;
  onDeleteGiftCode: (code: string) => void;
  availableGiftCodes: GiftCode[];
  userBets: UserBet[]; 
  
  onUpdateNotice: (text: string) => void;
  currentNotice: string;
}

const AdminView: React.FC<AdminViewProps> = (props) => {
  const { 
    tdsPool, 
    overrideWinGoNumber, onSetWinGoNumberOverride,
    overrideAviatorCrash, onSetAviatorCrashOverride,
    overrideK3Dice, onSetK3DiceOverride,
    override5DDigits, onSet5DDigitsOverride,
    overrideTRXDigit, onSetTRXDigitOverride,
    overrideDTResult, onSetDTResultOverride,
    overrideCricketRun, onSetCricketRunOverride,
    overrideVortexResult, onSetVortexResultOverride,
    overridePlinkoIndex, onSetPlinkoIndexOverride,
    pendingDepositRequests, onProcessDeposit,
    pendingWithdrawalRequests, onProcessWithdrawal,
    userBets, onUpdateNotice, currentNotice, allUsers
  } = props;

  const [currentSeed, setCurrentSeed] = useState("");
  const [showLiveBets, setShowLiveBets] = useState(false);
  const [adminMessages, setAdminMessages] = useState<Record<string, string>>({});
  const [noticeInput, setNoticeInput] = useState(currentNotice);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  
  // Accordion states
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Specific Game Inputs
  const [aviatorCrashInput, setAviatorCrashInput] = useState<string>('');
  const [k3Input, setK3Input] = useState<number[]>([1, 1, 1]);
  const [d5Input, setD5Input] = useState<number[]>([0, 0, 0, 0, 0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSeed(Math.floor(Date.now() / 1000).toString(16).toUpperCase());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleMessageChange = (txId: string, val: string) => {
    setAdminMessages(prev => ({ ...prev, [txId]: val }));
  };

  const getUserPhoneById = (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    return user ? user.phone : 'Anonymous';
  };

  const AdminSection = ({ id, icon, title, color, children }: { id: string, icon: string, title: string, color: string, children?: React.ReactNode }) => (
    <div className="bg-[#1e2330] rounded-[2rem] overflow-hidden border border-white/5 shadow-xl">
      <button onClick={() => toggleSection(id)} className="w-full p-6 flex justify-between items-center text-xs font-black uppercase group active:bg-white/5">
        <span className="flex items-center gap-3">{icon} <span className={`${color} group-hover:text-white transition-colors`}>{title}</span></span>
        <span className={`text-gray-600 transition-transform ${expandedSection === id ? 'rotate-90' : ''}`}>❯</span>
      </button>
      {expandedSection === id && (
        <div className="bg-black/40 p-6 animate-in slide-in-from-top duration-300 space-y-4">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-500 pb-24">
      {/* Overview Card */}
      <div className="bg-[#1e2330] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black font-orbitron flex items-center gap-2"><span className="text-red-500">⚡</span>Control Hub</h2>
          <div className="flex items-center gap-2 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
             <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
             <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest">Active</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
           <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
              <p className="text-[8px] text-gray-500 uppercase font-black mb-1">TDS Pool</p>
              <p className="text-lg font-black font-orbitron text-white">🪙 {tdsPool.toLocaleString()}</p>
           </div>
           <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
              <p className="text-[8px] text-gray-500 uppercase font-black mb-1">Session ID</p>
              <p className="text-xs font-mono font-black text-blue-500">0x{currentSeed}</p>
           </div>
        </div>
      </div>

      {/* Global Notice */}
      <AdminSection id="notice" icon="📢" title="Global Notice" color="text-blue-400">
        <textarea 
          value={noticeInput} 
          onChange={(e) => setNoticeInput(e.target.value)}
          placeholder="Update scrolling message..."
          className="w-full h-24 bg-black/60 border border-white/10 rounded-2xl py-4 px-4 text-xs text-white resize-none outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button onClick={() => onUpdateNotice(noticeInput)} className="w-full bg-blue-600 py-3 rounded-xl font-black text-[10px] uppercase shadow-lg">Update Notice</button>
      </AdminSection>

      {/* Game Controls */}
      <div className="space-y-4">
        <p className="text-[9px] font-black uppercase text-gray-500 tracking-[0.3em] ml-2">Game Overrides</p>
        
        <AdminSection id="wingo" icon="🎰" title="WinGo Control" color="text-orange-400">
          <div className="grid grid-cols-5 gap-2">
            {[0,1,2,3,4,5,6,7,8,9].map(num => (
              <button key={num} onClick={() => onSetWinGoNumberOverride(num)} className={`aspect-square rounded-xl flex items-center justify-center font-black text-xl border-2 transition-all ${overrideWinGoNumber === num ? 'bg-orange-600 border-white scale-110 shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}>{num}</button>
            ))}
          </div>
          <button onClick={() => onSetWinGoNumberOverride(null)} className="w-full py-3 bg-white/10 rounded-xl text-[10px] font-black uppercase text-gray-400">Auto Predict</button>
        </AdminSection>

        <AdminSection id="aviator" icon="✈️" title="Aviator Control" color="text-red-400">
          <input type="number" step="0.01" placeholder="Crash Point (e.g. 5.50)" value={aviatorCrashInput} onChange={(e) => setAviatorCrashInput(e.target.value)} className="w-full bg-black/60 border border-white/10 rounded-xl py-3 px-4 text-sm font-mono text-white" />
          <button onClick={() => {onSetAviatorCrashOverride(Number(aviatorCrashInput)); alert("Point set!");}} className="w-full py-3 bg-red-600 text-white rounded-xl font-black text-[10px] uppercase">Set Crash Point</button>
        </AdminSection>

        <AdminSection id="k3" icon="🎲" title="K3 Dice Control" color="text-indigo-400">
          <div className="flex gap-4 justify-center">
             {[0, 1, 2].map(idx => (
               <select key={idx} value={k3Input[idx]} onChange={(e) => {
                 const newDice = [...k3Input];
                 newDice[idx] = Number(e.target.value);
                 setK3Input(newDice);
               }} className="bg-white/5 border border-white/10 rounded-xl py-3 px-2 text-white font-black">
                 {[1,2,3,4,5,6].map(v => <option key={v} value={v} className="bg-neutral-900">{v}</option>)}
               </select>
             ))}
          </div>
          <button onClick={() => {onSetK3DiceOverride(k3Input); alert("Dice result fixed!");}} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase">Apply K3 Result</button>
        </AdminSection>

        <AdminSection id="5d" icon="🔢" title="5D Digital Control" color="text-purple-400">
          <div className="flex gap-2 justify-center">
             {[0, 1, 2, 3, 4].map(idx => (
               <select key={idx} value={d5Input[idx]} onChange={(e) => {
                 const newDigits = [...d5Input];
                 newDigits[idx] = Number(e.target.value);
                 setD5Input(newDigits);
               }} className="bg-white/5 border border-white/10 rounded-xl py-3 px-1 text-xs text-white font-black flex-1">
                 {[0,1,2,3,4,5,6,7,8,9].map(v => <option key={v} value={v} className="bg-neutral-900">{v}</option>)}
               </select>
             ))}
          </div>
          <button onClick={() => {onSet5DDigitsOverride(d5Input); alert("5D Sequence Set!");}} className="w-full py-3 bg-purple-600 text-white rounded-xl font-black text-[10px] uppercase">Fix 5D Digits</button>
        </AdminSection>

        <AdminSection id="trx" icon="⛓️" title="TRX Hash Control" color="text-red-500">
           <div className="grid grid-cols-5 gap-2">
            {[0,1,2,3,4,5,6,7,8,9].map(num => (
              <button key={num} onClick={() => onSetTRXDigitOverride(num)} className={`aspect-square rounded-xl flex items-center justify-center font-black text-xl border-2 transition-all ${overrideTRXDigit === num ? 'bg-red-600 border-white scale-110 shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}>{num}</button>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="cricket" icon="🏏" title="Cricket Ball Control" color="text-green-500">
           <div className="grid grid-cols-5 gap-2">
            {[0,1,2,4,6].map(run => (
              <button key={run} onClick={() => onSetCricketRunOverride(run)} className={`aspect-square rounded-xl flex items-center justify-center font-black text-xl border-2 transition-all ${overrideCricketRun === run ? 'bg-green-600 border-white scale-110 shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}>{run}</button>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="dt" icon="🐉" title="Dragon Tiger Control" color="text-yellow-600">
          <div className="grid grid-cols-3 gap-3">
             {['Dragon', 'Tiger', 'Tie'].map(res => (
               <button key={res} onClick={() => onSetDTResultOverride(res)} className={`py-4 rounded-xl font-black text-[10px] uppercase border-2 ${overrideDTResult === res ? 'bg-yellow-600 border-white' : 'bg-white/5 border-white/5 text-gray-500'}`}>{res}</button>
             ))}
          </div>
        </AdminSection>

        <AdminSection id="vortex" icon="🌀" title="Vortex Wheel Control" color="text-purple-500">
          <div className="grid grid-cols-5 gap-2">
            {[0,1,2,3,4,5,6,7,8,9].map(num => (
              <button key={num} onClick={() => onSetVortexResultOverride(num)} className={`aspect-square rounded-xl flex items-center justify-center font-black text-xl border-2 transition-all ${overrideVortexResult === num ? 'bg-purple-600 border-white scale-110 shadow-lg' : 'bg-white/5 border-white/10 text-gray-500'}`}>{num}</button>
            ))}
          </div>
        </AdminSection>

        <AdminSection id="plinko" icon="🔵" title="Plinko Bucket Control" color="text-blue-500">
          <div className="grid grid-cols-6 gap-2">
            {[0,1,2,3,4,5,6,7,8,9,10].map(idx => (
              <button key={idx} onClick={() => onSetPlinkoIndexOverride(idx)} className={`aspect-square rounded-xl flex items-center justify-center font-black text-xs border-2 transition-all ${overridePlinkoIndex === idx ? 'bg-blue-600 border-white' : 'bg-white/5 border-white/10 text-gray-500'}`}>{idx}</button>
            ))}
          </div>
        </AdminSection>
      </div>

      <AdminSection id="monitor" icon="🎯" title="Live Stake Monitor" color="text-blue-400">
        <div className="space-y-3 max-h-[400px] overflow-y-auto no-scrollbar">
          {userBets.length > 0 ? userBets.map((bet) => (
            <div key={bet.id} className="bg-[#11131a] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-white bg-blue-600/20 px-2 py-0.5 rounded border border-blue-500/20 inline-block">{bet.game}</p>
                <p className="text-[9px] font-black text-gray-500 uppercase">Selection: <span className="text-yellow-500">{String(bet.selection)}</span></p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black font-orbitron text-white">🪙 {bet.amount}</p>
                <span className={`text-[8px] font-black uppercase ${bet.status === 'Win' ? 'text-green-500' : bet.status === 'Loss' ? 'text-red-500' : 'text-yellow-500'}`}>{bet.status}</span>
              </div>
            </div>
          )) : <p className="text-center text-[10px] text-gray-600 py-10 uppercase font-black">No active bets monitored</p>}
        </div>
      </AdminSection>

      {/* Withdrawal Queue */}
      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 shadow-2xl space-y-4">
        <h3 className="font-black font-orbitron text-xs text-orange-400 uppercase tracking-widest flex items-center gap-2">
          <span className="w-1 h-3 bg-orange-500 rounded-full"></span> Withdrawal Queue ({pendingWithdrawalRequests.length})
        </h3>
        <div className="space-y-4 max-h-[400px] overflow-y-auto no-scrollbar">
          {pendingWithdrawalRequests.map(req => (
            <div key={req.id} className="bg-[#11131a] p-5 rounded-3xl border border-white/5 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                 <div>
                   <p className="text-[9px] text-gray-500 uppercase font-black">User</p>
                   <p className="text-sm font-black text-white">{getUserPhoneById(req.userId)}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-[9px] text-gray-500 uppercase font-black">Coins</p>
                   <p className="text-sm font-black text-orange-500">🪙 {req.coins}</p>
                 </div>
              </div>
              
              <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                 <p className="text-[8px] text-gray-600 font-black uppercase mb-1">Target UPI ID</p>
                 <p className="text-xs font-mono font-black text-indigo-400">{req.upiId}</p>
              </div>

              <input 
                type="text" 
                placeholder="Message for user (Optional)..."
                value={adminMessages[req.id] || ""}
                onChange={(e) => handleMessageChange(req.id, e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl py-3 px-4 text-[10px] text-white outline-none"
              />
              <div className="flex gap-2">
                <button onClick={() => onProcessWithdrawal(req.id, 'Completed', adminMessages[req.id])} className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-[10px] font-black uppercase active:scale-95 shadow-lg">Mark Paid</button>
                <button onClick={() => onProcessWithdrawal(req.id, 'Rejected', adminMessages[req.id])} className="flex-1 bg-red-600/20 text-red-500 py-3 rounded-xl text-[10px] font-black uppercase border border-red-500/20 active:scale-95">Decline</button>
              </div>
            </div>
          ))}
          {pendingWithdrawalRequests.length === 0 && <p className="text-center text-[8px] text-gray-600 uppercase py-10 italic">No withdrawals pending</p>}
        </div>
      </div>

      {/* Deposit Requests */}
      <div className="bg-[#1e2330] rounded-[2.5rem] p-6 border border-white/5 shadow-2xl space-y-4">
        <h3 className="font-black font-orbitron text-xs text-green-400 uppercase tracking-widest flex items-center gap-2">
          <span className="w-1 h-3 bg-green-500 rounded-full"></span> Deposit Queue ({pendingDepositRequests.length})
        </h3>
        <div className="space-y-4 max-h-[600px] overflow-y-auto no-scrollbar">
          {pendingDepositRequests.map(req => (
            <div key={req.id} className="bg-[#11131a] p-5 rounded-3xl border border-white/5 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                 <div>
                   <p className="text-[9px] text-gray-500 uppercase font-black">User</p>
                   <p className="text-sm font-black text-white">{getUserPhoneById(req.userId)}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-[9px] text-gray-500 uppercase font-black">Amount</p>
                   <p className="text-sm font-black text-green-500">₹{req.amount}</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                  <p className="text-[8px] text-gray-600 font-black uppercase mb-1">Depositor UPI ID</p>
                  <p className="text-[10px] font-mono font-black text-blue-400">{req.userUpiId || 'Not provided'}</p>
                </div>
                <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                  <p className="text-[8px] text-gray-600 font-black uppercase mb-1">UTR Number</p>
                  <p className="text-[10px] font-mono font-black text-green-400 tracking-tighter">{req.utr || 'N/A'}</p>
                </div>
              </div>

              {req.screenshotUrl && (
                <div className="space-y-1">
                   <p className="text-[8px] text-gray-600 font-black uppercase px-1">Payment Proof</p>
                   <div 
                    onClick={() => setSelectedScreenshot(req.screenshotUrl || null)}
                    className="w-full h-24 rounded-xl border border-white/10 overflow-hidden bg-black cursor-pointer hover:border-blue-500/30 transition-all"
                   >
                     <img src={req.screenshotUrl} alt="Proof" className="w-full h-full object-cover" />
                   </div>
                </div>
              )}

              <input 
                type="text" 
                placeholder="Message for user..."
                value={adminMessages[req.id] || ""}
                onChange={(e) => handleMessageChange(req.id, e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl py-3 px-4 text-[10px] text-white outline-none"
              />
              <div className="flex gap-2">
                <button onClick={() => onProcessDeposit(req.id, 'Completed', adminMessages[req.id])} className="flex-1 bg-green-600 text-white py-3 rounded-xl text-[10px] font-black uppercase active:scale-95 shadow-lg">Approve</button>
                <button onClick={() => onProcessDeposit(req.id, 'Rejected', adminMessages[req.id])} className="flex-1 bg-red-600/20 text-red-500 py-3 rounded-xl text-[10px] font-black uppercase border border-red-500/20 active:scale-95">Reject</button>
              </div>
            </div>
          ))}
          {pendingDepositRequests.length === 0 && <p className="text-center text-[8px] text-gray-600 uppercase py-10 italic">No deposits pending</p>}
        </div>
      </div>

      {/* Screenshot Modal for Admin */}
      {selectedScreenshot && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
           <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden p-2 relative shadow-[0_0_50px_rgba(255,255,255,0.1)]">
              <img src={selectedScreenshot} alt="Full View" className="w-full h-auto rounded-2xl" />
              <button 
                onClick={() => setSelectedScreenshot(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center text-xl font-bold backdrop-blur-md"
              >✕</button>
           </div>
           <p className="mt-4 text-gray-500 font-black uppercase tracking-widest text-xs">Payment Screenshot Full View</p>
        </div>
      )}
    </div>
  );
};

export default AdminView;
