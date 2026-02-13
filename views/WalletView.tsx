
import React, { useState, useRef } from 'react';
import { Transaction, TransactionStatus, TransactionType } from '../types.ts';

interface WalletViewProps {
  balance: number;
  hasDeposited: boolean;
  onDeposit: (utr: string, depositAmount: number, userUpiId: string, screenshotUrl: string) => void;
  onWithdrawalRequest: (requestedCoins: number, upiId: string, tdsAmount: number) => void;
  transactions: Transaction[];
}

const DEPOSIT_UPI_ID = "6207559408@naviaxis";
const DEPOSIT_NAME = "RISHI KUMAR";
const COINS_PER_RUPEE = 10; 
const MIN_WITHDRAW_COINS = 200;
const TDS_PERCENTAGE = 0.03; // 3%
const ACTIVATION_DEPOSIT_INR = 20;

const WalletView: React.FC<WalletViewProps> = ({ balance, hasDeposited, onDeposit, onWithdrawalRequest, transactions }) => {
  const [view, setView] = useState<'Main' | 'Deposit' | 'Withdraw'>('Main');
  const [utr, setUtr] = useState('');
  const [userUpiId, setUserUpiId] = useState('');
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [depositAmountInput, setDepositAmountInput] = useState<string>('200');
  const [withdrawAmountInput, setWithdrawAmountInput] = useState('');
  const [upiId, setUpiId] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatTimestamp = (ts: number) => {
    const d = new Date(ts);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  const getStatusDisplay = (status: TransactionStatus) => {
    switch (status) {
      case 'Pending':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
            <span className="text-[9px] font-black uppercase text-yellow-500 tracking-wider">Processing</span>
          </div>
        );
      case 'Completed':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
            <span className="text-[10px]">✓</span>
            <span className="text-[9px] font-black uppercase text-green-500 tracking-wider">Completed</span>
          </div>
        );
      case 'Rejected':
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20">
            <span className="text-[10px]">✕</span>
            <span className="text-[9px] font-black uppercase text-red-500 tracking-wider">Failed</span>
          </div>
        );
      default:
        return null;
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyUpiIdToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(DEPOSIT_UPI_ID);
      alert("UPI ID copied!");
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = DEPOSIT_UPI_ID;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert("UPI ID copied!");
    }
  };

  const currentDepositAmount = Number(depositAmountInput);
  const estimatedCoins = isNaN(currentDepositAmount) ? 0 : currentDepositAmount * COINS_PER_RUPEE;
  const isDepositAmountValid = currentDepositAmount >= 20;

  // Construct UPI dynamic link: upi://pay?pa=...&pn=...&am=...&cu=INR
  const upiLink = `upi://pay?pa=${DEPOSIT_UPI_ID}&pn=${encodeURIComponent(DEPOSIT_NAME)}&am=${currentDepositAmount || 0}&cu=INR`;

  if (view === 'Deposit') {
    return (
      <div className="p-4 space-y-6 animate-in fade-in duration-300 pb-24">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => setView('Main')} className="text-2xl w-10 h-10 flex items-center justify-center bg-white/5 rounded-full">❮</button>
          <h2 className="text-xl font-bold font-orbitron">Add Cash</h2>
        </div>

        {/* Step 1: Input Amount */}
        <div className="bg-[#1e2330] rounded-3xl p-6 border border-white/5 space-y-4 shadow-xl">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Enter Deposit Amount (₹)</label>
            <input 
              type="number" 
              placeholder="e.g. 500"
              value={depositAmountInput}
              onChange={(e) => setDepositAmountInput(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-1 focus:ring-green-500 transition-all font-mono text-2xl text-center"
            />
            <div className="flex justify-between items-center px-1 mt-2">
               <p className="text-[10px] text-green-400 font-bold">Estimated: 🪙 {estimatedCoins.toLocaleString()} Coins</p>
               <p className="text-[8px] text-gray-500 uppercase font-black tracking-tighter">Min: ₹20</p>
            </div>
          </div>
        </div>

        {/* Dynamic QR Section */}
        {isDepositAmountValid ? (
          <div className="bg-white rounded-[2.5rem] p-6 text-center space-y-4 border border-white/10 shadow-2xl overflow-hidden relative animate-in zoom-in duration-500">
            <div className="flex flex-col items-center">
               <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-green-500 rounded flex items-center justify-center text-white font-bold text-lg">n</div>
                  <span className="text-2xl font-black text-[#1e1e1e]">navi</span>
               </div>
               
               <p className="text-[12px] text-gray-600 font-bold mb-2">Scan to pay ₹{currentDepositAmount}</p>
               <p className="text-[9px] text-gray-400 font-medium mb-4">Amount is pre-filled in QR</p>
               
               <div className="w-56 h-56 bg-white p-2 border-2 border-gray-100 rounded-xl mx-auto flex items-center justify-center relative shadow-inner mb-6">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiLink)}`} 
                    alt="Deposit QR" 
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white p-1 rounded-md shadow-lg flex items-center justify-center">
                      <div className="w-full h-full bg-green-500 rounded flex items-center justify-center text-white font-black text-xs">n</div>
                  </div>
               </div>

               <div className="text-center space-y-1">
                  <p className="text-sm font-black text-gray-900 uppercase tracking-widest">{DEPOSIT_NAME}</p>
                  <div className="flex items-center justify-center gap-2">
                     <p className="text-[10px] text-gray-500 font-bold font-mono">UPI ID : {DEPOSIT_UPI_ID}</p>
                     <button onClick={copyUpiIdToClipboard} className="text-[8px] bg-gray-100 px-2 py-1 rounded font-black text-blue-600 active:bg-gray-200">COPY</button>
                  </div>
               </div>
            </div>
          </div>
        ) : (
          <div className="bg-black/20 rounded-[2.5rem] p-10 text-center border border-dashed border-white/10">
             <span className="text-3xl opacity-20 block mb-2">QR</span>
             <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Enter amount to generate QR</p>
          </div>
        )}

        {/* Proof Submission Section */}
        <div className="bg-[#1e2330] rounded-3xl p-6 border border-white/5 space-y-4 shadow-xl">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Your UPI ID (Payer)</label>
            <input 
              type="text" 
              placeholder="e.g. yourname@upi"
              value={userUpiId}
              onChange={(e) => setUserUpiId(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-mono"
            />
          </div>
          
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">12-Digit Transaction ID (UTR)</label>
            <input 
              type="text" 
              placeholder="Enter 12-digit UTR"
              value={utr}
              onChange={(e) => setUtr(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all font-mono tracking-widest"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Payment Screenshot</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center bg-black/20 cursor-pointer hover:border-blue-500/50 transition-all overflow-hidden"
            >
              {screenshot ? (
                <img src={screenshot} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <span className="text-2xl mb-1 block">📸</span>
                  <span className="text-[10px] font-black text-gray-500 uppercase">Upload Proof</span>
                </div>
              )}
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleScreenshotChange}
            />
          </div>

          <button 
            onClick={() => {
              if (!userUpiId) { alert("Please enter your UPI ID!"); return; }
              if (utr.length < 10) { alert("Please enter a valid UTR number!"); return; }
              if (!screenshot) { alert("Please upload a payment screenshot!"); return; }
              onDeposit(utr, currentDepositAmount, userUpiId, screenshot);
              setView('Main');
            }}
            disabled={!utr.trim() || !userUpiId.trim() || !isDepositAmountValid || !screenshot}
            className="w-full py-5 rounded-2xl font-black text-sm uppercase bg-green-600 text-white shadow-xl shadow-green-900/20 active:scale-95 disabled:opacity-50 transition-all border border-green-500/20"
          >
            Verify & Add Cash
          </button>
        </div>
      </div>
    );
  }

  if (view === 'Withdraw') {
    const requestedCoins = Number(withdrawAmountInput);
    const tdsAmount = isNaN(requestedCoins) || requestedCoins < MIN_WITHDRAW_COINS ? 0 : Math.floor(requestedCoins * TDS_PERCENTAGE);
    const netCoinsToWithdraw = requestedCoins - tdsAmount;
    const inrValue = netCoinsToWithdraw / COINS_PER_RUPEE;

    return (
      <div className="p-4 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center gap-4 mb-4">
          <button onClick={() => setView('Main')} className="text-2xl w-10 h-10 flex items-center justify-center bg-white/5 rounded-full">❮</button>
          <h2 className="text-xl font-bold font-orbitron">Withdrawal</h2>
        </div>

        {!hasDeposited ? (
          <div className="bg-[#1e2330] rounded-[2.5rem] p-10 border border-white/5 text-center space-y-6">
            <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto text-4xl border border-red-500/20">🔒</div>
            <div className="space-y-2">
              <h3 className="text-xl font-black font-orbitron text-white">Withdrawal Locked</h3>
              <p className="text-xs text-gray-500 leading-relaxed">To activate withdrawals, you must complete at least one deposit of minimum <span className="text-green-500 font-bold">₹{ACTIVATION_DEPOSIT_INR}</span>.</p>
            </div>
            <button 
              onClick={() => setView('Deposit')}
              className="w-full py-4 bg-green-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-green-900/20 active:scale-95 transition-all"
            >
              Deposit ₹{ACTIVATION_DEPOSIT_INR} Now
            </button>
          </div>
        ) : (
          <div className="bg-[#1e2330] rounded-3xl p-8 border border-white/5 space-y-6">
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase font-black mb-1">Available balance</p>
              <p className="text-3xl font-black font-orbitron text-blue-400">🪙 {balance.toLocaleString()}</p>
            </div>

            <div className="space-y-4">
               <div className="space-y-1">
                 <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Coins to withdraw</label>
                 <input 
                   type="number" 
                   placeholder={`Min ${MIN_WITHDRAW_COINS} Coins`}
                   value={withdrawAmountInput}
                   onChange={(e) => setWithdrawAmountInput(e.target.value)}
                   className="w-full bg-[#11131a] border border-white/10 rounded-2xl py-5 px-6 text-white text-xl font-bold"
                 />
                 <p className="text-[10px] text-gray-500 mt-2 px-1">Note: 200 coins = ₹20</p>
               </div>

               <div className="space-y-1">
                 <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Withdraw UPI ID</label>
                 <input 
                   type="text" 
                   placeholder="Enter UPI ID"
                   value={upiId}
                   onChange={(e) => setUpiId(e.target.value)}
                   className="w-full bg-[#11131a] border border-white/10 rounded-2xl py-4 px-6 text-white"
                 />
               </div>

               {requestedCoins >= MIN_WITHDRAW_COINS && (
                 <div className="bg-black/40 rounded-2xl p-5 border border-white/5 space-y-3">
                   <div className="flex justify-between text-[10px] font-bold uppercase text-gray-500">
                     <span>Requested:</span>
                     <span>🪙 {requestedCoins}</span>
                   </div>
                   <div className="flex justify-between text-[10px] font-bold uppercase text-red-500">
                     <span>TDS Deduction (3%):</span>
                     <span>- 🪙 {tdsAmount}</span>
                   </div>
                   <div className="pt-3 border-t border-white/5 flex justify-between items-center">
                     <span className="text-xs font-black uppercase text-green-500">Estimated INR:</span>
                     <span className="text-xl font-black font-orbitron text-white">₹{inrValue.toFixed(2)}</span>
                   </div>
                   <p className="text-[8px] text-gray-600 italic text-center">TDS coins are collected in the Admin pool for top ranker rewards.</p>
                 </div>
               )}

               <button 
                 onClick={() => {
                   if (requestedCoins < MIN_WITHDRAW_COINS) { alert(`Minimum ${MIN_WITHDRAW_COINS} coins required`); return; }
                   if (requestedCoins > balance) { alert("Insufficient balance"); return; }
                   if (!upiId) { alert("Enter UPI ID"); return; }
                   onWithdrawalRequest(requestedCoins, upiId, tdsAmount);
                   setView('Main');
                 }}
                 disabled={requestedCoins < MIN_WITHDRAW_COINS || requestedCoins > balance || !upiId}
                 className="w-full py-5 rounded-2xl font-black text-sm uppercase bg-blue-600 shadow-xl shadow-blue-900/30 active:scale-95 disabled:opacity-30"
               >
                 Confirm Withdrawal
               </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4">
      <div className="bg-[#242938] rounded-[2.5rem] p-8 text-center relative overflow-hidden shadow-2xl border border-white/5">
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-purple-500/10 blur-3xl rounded-full"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/10 blur-3xl rounded-full"></div>
        <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mb-3 relative z-10">Total Balance</p>
        <h2 className="text-5xl font-black font-orbitron mb-8 relative z-10 flex items-center justify-center gap-3">
           <span className="text-3xl text-yellow-500">🪙</span>
           {balance.toLocaleString()}
        </h2>
        <div className="grid grid-cols-2 gap-4 relative z-10">
          <button onClick={() => setView('Deposit')} className="bg-[#28b463] py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 flex items-center justify-center gap-2"><span>📥</span> Deposit</button>
          <button onClick={() => setView('Withdraw')} className="bg-blue-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg active:scale-95 flex items-center justify-center gap-2"><span>📤</span> Withdraw</button>
        </div>
      </div>

      <div className="bg-[#1e2330] rounded-[2rem] p-6 border border-white/5">
        <h3 className="font-black font-orbitron text-[10px] text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <span className="w-1 h-3 bg-blue-500 rounded-full"></span> Transaction History
        </h3>
        <div className="space-y-4 max-h-[400px] overflow-y-auto scrollbar-hide">
          {transactions.map((tx) => (
            <div key={tx.id} className="bg-[#11131a] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
              <div>
                <p className="text-xs font-black text-gray-200">{tx.type}</p>
                <p className="text-[9px] text-gray-500">{formatTimestamp(tx.timestamp)}</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-black font-orbitron ${tx.type === 'Deposit' || tx.type === 'Gift' || tx.type === 'Reward' ? 'text-green-500' : 'text-red-500'}`}>
                  {tx.type === 'Deposit' || tx.type === 'Gift' || tx.type === 'Reward' ? '+' : '-'}{tx.coins?.toLocaleString()}
                </p>
                {getStatusDisplay(tx.status)}
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="text-center py-10 opacity-30">
               <p className="text-2xl mb-2">📜</p>
               <p className="text-[10px] font-black uppercase tracking-widest">No history found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletView;
