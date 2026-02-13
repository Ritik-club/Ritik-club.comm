
import React, { useState, useEffect, useRef } from 'react';
import { Tab, UserState, GameType, GameMode, Transaction, UserBet, GameResult, ColorType, BigSmallType, GiftCode } from './types.ts';
import { INITIAL_BALANCE, COLORS_BY_NUMBER } from './constants.tsx';
import Navigation from './components/Navigation.tsx';
import HomeView from './views/HomeView.tsx';
import WalletView from './views/WalletView.tsx';
import ProfileView from './views/ProfileView.tsx';
import AuthModal from './components/AuthModal.tsx';
import AdminView from './views/AdminView.tsx';
import LeaderboardView from './views/LeaderboardView.tsx';
import WinGoGame from './views/WinGoGame.tsx';
import AviatorGame from './views/AviatorGame.tsx';
import MinesGame from './views/MinesGame.tsx';
import ChickenRoad2 from './views/ChickenRoad2.tsx';
import VortexGame from './views/VortexGame.tsx';
import CricketGame from './views/CricketGame.tsx';
import K3Game from './views/K3Game.tsx';
import D5Game from './views/D5Game.tsx';
import TRXGame from './views/TRXGame.tsx';
import DragonTigerGame from './views/DragonTigerGame.tsx';
import PlinkoGame from './views/PlinkoGame.tsx';
import ReferralView from './views/ReferralView.tsx';
import ResultModal from './components/ResultModal.tsx';

const ADMIN_PHONE = "6207559408";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [activeMode, setActiveMode] = useState<GameMode>('1min');
  
  const [user, setUser] = useState<UserState | null>(() => {
    const saved = localStorage.getItem('ritik_club_v2_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [dbUsers, setDbUsers] = useState<UserState[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_db');
    return saved ? JSON.parse(saved) : [];
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_tx');
    return saved ? JSON.parse(saved) : [];
  });

  const [allBets, setAllBets] = useState<UserBet[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_bets');
    return saved ? JSON.parse(saved) : [];
  });

  const [giftCodes, setGiftCodes] = useState<GiftCode[]>(() => {
    const saved = localStorage.getItem('ritik_club_gift_codes');
    return saved ? JSON.parse(saved) : [];
  });

  const [customGameLinks, setCustomGameLinks] = useState<{name: string, url: string}[]>(() => {
    const saved = localStorage.getItem('ritik_club_game_links');
    return saved ? JSON.parse(saved) : [];
  });

  // WinGo Logic State
  const [winGoTimeLeft, setWinGoTimeLeft] = useState(60);
  const [winGoPeriod, setWinGoPeriod] = useState("");
  const [winGoResults, setWinGoResults] = useState<GameResult[]>(() => {
    const saved = localStorage.getItem('ritik_club_wingo_res');
    return saved ? JSON.parse(saved) : [];
  });

  // Admin Overrides State
  const [overrideWinGoNumber, setOverrideWinGoNumber] = useState<number | null>(null);
  const [overrideAviatorCrash, setOverrideAviatorCrash] = useState<number | null>(null);
  const [overrideTRXDigit, setOverrideTRXDigit] = useState<number | null>(null);
  const [overrideDTResult, setOverrideDTResult] = useState<string | null>(null);
  const [overridePlinkoIndex, setOverridePlinkoIndex] = useState<number | null>(null);
  const [overrideK3Dice, setOverrideK3Dice] = useState<number[] | null>(null);
  const [override5DDigits, setOverride5DDigits] = useState<number[] | null>(null);
  const [overrideVortexResult, setOverrideVortexResult] = useState<number | null>(null);
  const [overrideCricketRun, setOverrideCricketRun] = useState<number | null>(null);
  const [overrideMinesLayout, setOverrideMinesLayout] = useState<number[] | null>(null);

  const userRef = useRef<UserState | null>(null);
  const betsRef = useRef<UserBet[]>([]);
  const resultsRef = useRef<GameResult[]>([]);
  const overridesRef = useRef({ wingo: overrideWinGoNumber });

  useEffect(() => { userRef.current = user; }, [user]);
  useEffect(() => { betsRef.current = allBets; }, [allBets]);
  useEffect(() => { resultsRef.current = winGoResults; }, [winGoResults]);
  useEffect(() => { overridesRef.current.wingo = overrideWinGoNumber; }, [overrideWinGoNumber]);

  // WinGo Timer (1 Minute)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const seconds = now.getSeconds();
      const remaining = 60 - seconds;
      setWinGoTimeLeft(remaining);

      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const totalMinutes = (now.getHours() * 60) + now.getMinutes();
      const currentPeriod = dateStr + totalMinutes.toString().padStart(4, '0');
      
      setWinGoPeriod(prev => {
        if (prev !== "" && currentPeriod !== prev) {
          // Process the result for the period that just ended
          processWinGoResult(prev);
        }
        return currentPeriod;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const processWinGoResult = (periodToProcess: string) => {
    const currentBets = betsRef.current.filter(b => b.game === GameType.WINGO && b.period === periodToProcess && b.status === 'Pending');
    
    // Check override first (STRICT PRIORITY)
    let winningNum = overridesRef.current.wingo;

    // Smart House Profit Logic (Only if Admin hasn't overridden)
    if (winningNum === null) {
      const payoutStats: { number: number, totalPayout: number }[] = [];
      for (let n = 0; n <= 9; n++) {
        let totalPotentialPayout = 0;
        const colors = COLORS_BY_NUMBER[n] as ColorType[];
        const bigSmall: BigSmallType = n >= 5 ? 'Big' : 'Small';
        currentBets.forEach(bet => {
          if (typeof bet.selection === 'number' && bet.selection === n) totalPotentialPayout += bet.amount * 8.92;
          else if (Object.values(ColorType).includes(bet.selection) && colors.includes(bet.selection)) {
             if (bet.selection === ColorType.VIOLET) totalPotentialPayout += bet.amount * 4.41;
             else if ((n === 0 || n === 5) && (bet.selection === ColorType.RED || bet.selection === ColorType.GREEN)) totalPotentialPayout += bet.amount * 1.5;
             else totalPotentialPayout += bet.amount * 1.96;
          } else if ((bet.selection === 'Big' || bet.selection === 'Small') && bet.selection === bigSmall) totalPotentialPayout += bet.amount * 1.96;
        });
        payoutStats.push({ number: n, totalPayout: totalPotentialPayout });
      }
      const minPayout = Math.min(...payoutStats.map(s => s.totalPayout));
      const candidates = payoutStats.filter(s => s.totalPayout === minPayout).map(s => s.number);
      const lastNum = resultsRef.current[0]?.number;
      let selectionPool = candidates;
      if (candidates.length > 1 && lastNum !== undefined) selectionPool = candidates.filter(c => c !== lastNum);
      winningNum = selectionPool[Math.floor(Math.random() * selectionPool.length)];
    }

    setOverrideWinGoNumber(null); // Clear override after result is produced

    const winningColors = COLORS_BY_NUMBER[winningNum] as ColorType[];
    const winningBigSmall: BigSmallType = winningNum >= 5 ? 'Big' : 'Small';
    const newResult: GameResult = { id: "RES" + Date.now(), period: periodToProcess, number: winningNum, colors: winningColors, bigSmall: winningBigSmall, timestamp: Date.now() };

    setWinGoResults(prev => {
      const updated = [newResult, ...prev].slice(0, 50);
      localStorage.setItem('ritik_club_wingo_res', JSON.stringify(updated));
      return updated;
    });

    const updatedBetsList = betsRef.current.map(bet => {
      if (bet.game === GameType.WINGO && bet.period === periodToProcess && bet.status === 'Pending') {
        let isWin = false;
        let payout = 0;
        if (typeof bet.selection === 'number') { isWin = bet.selection === winningNum; payout = isWin ? bet.amount * 8.92 : 0; }
        else if (Object.values(ColorType).includes(bet.selection)) {
          isWin = winningColors.includes(bet.selection);
          if (isWin) {
            if (bet.selection === ColorType.VIOLET) payout = bet.amount * 4.41;
            else if ((winningNum === 0 || winningNum === 5) && (bet.selection === ColorType.RED || bet.selection === ColorType.GREEN)) payout = bet.amount * 1.5;
            else payout = bet.amount * 1.96;
          }
        } else if (bet.selection === 'Big' || bet.selection === 'Small') { isWin = bet.selection === winningBigSmall; payout = isWin ? bet.amount * 1.96 : 0; }
        if (isWin && userRef.current) updateUser({ ...userRef.current, balance: userRef.current.balance + payout });
        return { ...bet, status: isWin ? 'Win' : 'Loss', payout };
      }
      return bet;
    });
    setAllBets(updatedBetsList);
  };

  const updateUser = (updated: UserState) => {
    setUser(updated);
    setDbUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
  };

  const handleBet = (betData: any) => {
    if (!user || user.balance < betData.amount) { alert("Insufficient Balance!"); return null; }
    const newBet: UserBet = { id: "B" + Math.floor(100000 + Math.random() * 900000), game: betData.game, period: betData.period || (betData.game === GameType.WINGO ? winGoPeriod : "LATEST"), mode: activeMode, amount: betData.amount, selection: betData.selection, status: 'Pending', timestamp: Date.now() };
    setAllBets(prev => [newBet, ...prev]);
    updateUser({ ...user, balance: user.balance - betData.amount, totalTurnover: user.totalTurnover + betData.amount });
    return newBet.id;
  };

  const handleWin = (betId: string, payout: number) => {
    setAllBets(prev => prev.map(b => b.id === betId ? { ...b, status: payout > 0 ? 'Win' : 'Loss', payout } : b));
    if (userRef.current && payout > 0) updateUser({ ...userRef.current, balance: userRef.current.balance + payout });
  };

  const handleAuth = (phone: string, password: string, isRegistering: boolean, referralCode?: string) => {
    if (isRegistering) {
      const alreadyExists = dbUsers.some(u => u.phone === phone);
      if (alreadyExists) return alert("Phone already exists!");
      const newUser: UserState = { id: "U" + Math.floor(100000 + Math.random() * 900000), phone, password, balance: INITIAL_BALANCE, referralCode: referralCode || "RC" + Math.floor(1000 + Math.random() * 9000), vipLevel: 1, totalTurnover: 0, hasDeposited: false };
      setDbUsers(prev => [...prev, newUser]);
      setUser(newUser);
    } else {
      const found = dbUsers.find(u => u.phone === phone && u.password === password);
      if (!found) return alert("Invalid phone or password!");
      setUser(found);
    }
  };

  const handleRedeemGift = (code: string) => {
    const gc = giftCodes.find(g => g.code === code);
    if (!gc) return alert("Invalid or Expired Gift Code!");
    updateUser({ ...user!, balance: user!.balance + gc.coins });
    setGiftCodes(prev => prev.filter(g => g.code !== code));
    alert(`Redeemed 🪙 ${gc.coins}!`);
  };

  if (!user) return <AuthModal onLogin={handleAuth} />;

  return (
    <div className="min-h-screen bg-[#171d2b] text-white flex justify-center">
      <div className="w-full max-w-md pb-24 relative h-screen overflow-y-auto no-scrollbar shadow-2xl bg-[#171d2b]">
        {/* Header */}
        <div className="sticky top-0 z-50 bg-[#171d2b] px-4 py-3 flex justify-between items-center border-b border-white/5">
           <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#3e7eff] rounded-lg flex items-center justify-center font-orbitron font-black text-white shadow-lg">R</div>
              <span className="font-orbitron font-black tracking-tighter text-lg italic uppercase">RITIK CLUB</span>
           </div>
           <div className="bg-[#1f263a] px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/5 shadow-inner">
              <span className="text-yellow-500 font-bold text-sm">🪙</span>
              <span className="font-black text-sm">{user.balance.toFixed(2)}</span>
              <button onClick={() => setActiveTab(Tab.WALLET)} className="ml-1 w-5 h-5 bg-[#3e7eff] rounded-full flex items-center justify-center text-[10px]">+</button>
           </div>
        </div>

        {activeTab === Tab.HOME && !activeGame && (
          <HomeView user={user} onSelectGame={setActiveGame} customLinks={customGameLinks} notice="Ritik Club Official Protocol Online. Play and Win." />
        )}
        
        {activeTab === Tab.HOME && activeGame === GameType.WINGO && <WinGoGame onBack={() => setActiveGame(null)} balance={user.balance} activeMode={activeMode} setActiveMode={setActiveMode} period={winGoPeriod} timeLeft={winGoTimeLeft} results={winGoResults} onBet={(b) => handleBet({...b, game: GameType.WINGO})} userBets={allBets.filter(b => b.game === GameType.WINGO)} lastProfit={0} triggerWinLossAnimation={false} onWinLossAnimationComplete={() => {}} overrideNumber={overrideWinGoNumber} />}
        {activeTab === Tab.HOME && activeGame === GameType.AVIATOR && <AviatorGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.AVIATOR)} overrideCrashPoint={overrideAviatorCrash} onSetOverrideCrashPoint={setOverrideAviatorCrash} />}
        {activeTab === Tab.HOME && activeGame === GameType.MINES && <MinesGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.MINES)} generateMinesLayout={(p, count) => overrideMinesLayout || [1, 5, 10, 15, 20].slice(0, count)} />}
        {activeTab === Tab.HOME && activeGame === GameType.CHICKEN_ROAD_2 && <ChickenRoad2 onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.CHICKEN_ROAD_2)} />}
        {activeTab === Tab.HOME && activeGame === GameType.VORTEX && <VortexGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.VORTEX)} overrideResult={overrideVortexResult} onSetOverrideResult={setOverrideVortexResult} />}
        {activeTab === Tab.HOME && activeGame === GameType.CRICKET && <CricketGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.CRICKET)} overrideNextRun={overrideCricketRun} onSetOverrideNextRun={setOverrideCricketRun} />}
        {activeTab === Tab.HOME && activeGame === GameType.K3 && <K3Game onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.K3)} overrideK3Dice={overrideK3Dice} onSetOverrideK3Dice={setOverrideK3Dice} />}
        {activeTab === Tab.HOME && activeGame === GameType.D5 && <D5Game onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.D5)} override5DDigits={override5DDigits} onSetOverride5DDigits={setOverride5DDigits} />}
        {activeTab === Tab.HOME && activeGame === GameType.TRX && <TRXGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.TRX)} overrideTRXDigit={overrideTRXDigit} onSetOverrideTRXDigit={setOverrideTRXDigit} />}
        {activeTab === Tab.HOME && activeGame === GameType.DRAGON_TIGER && <DragonTigerGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.DRAGON_TIGER)} overrideDTResult={overrideDTResult} onSetOverrideDTResult={setOverrideDTResult} />}
        {activeTab === Tab.HOME && activeGame === GameType.PLINKO && <PlinkoGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.PLINKO)} overridePlinkoIndex={overridePlinkoIndex} onSetOverridePlinkoIndex={setOverridePlinkoIndex} />}
        
        {activeTab === Tab.LEADERBOARD && <LeaderboardView members={dbUsers.map(u => ({ id: u.id, phone: u.phone, totalTurnover: u.totalTurnover }))} currentUser={user} />}
        {activeTab === Tab.HISTORY && <ReferralView user={user} />}
        {activeTab === Tab.WALLET && <WalletView balance={user.balance} hasDeposited={user.hasDeposited} onDeposit={(utr, amt, upi, ss) => { const tx: Transaction = { id: "TX"+Date.now(), userId: user.id, type: 'Deposit', amount: amt, coins: amt*10, status: 'Pending', timestamp: Date.now(), utr, userUpiId: upi, screenshotUrl: ss }; setTransactions(prev => [tx, ...prev]); alert("Deposit submitted for approval!"); }} onWithdrawalRequest={(coins, upi, tds) => { const tx: Transaction = { id: "TX"+Date.now(), userId: user.id, type: 'Withdrawal', coins, status: 'Pending', timestamp: Date.now(), upiId: upi, tdsAmount: tds }; setTransactions(prev => [tx, ...prev]); updateUser({ ...user, balance: user.balance - coins }); alert("Withdrawal in progress!"); }} transactions={transactions.filter(t => t.userId === user.id)} />}
        {activeTab === Tab.PROFILE && <ProfileView user={user} setTab={setActiveTab} onUpdateUser={updateUser} onRedeemGiftCode={handleRedeemGift} />}
        
        {activeTab === Tab.ADMIN && user.phone === ADMIN_PHONE && (
          <AdminView 
            allUsers={dbUsers} 
            pendingDepositRequests={transactions.filter(t => t.type === 'Deposit' && t.status === 'Pending')}
            pendingWithdrawalRequests={transactions.filter(t => t.type === 'Withdrawal' && t.status === 'Pending')}
            onProcessDeposit={(id, status) => {
              const tx = transactions.find(t => t.id === id);
              if (tx && status === 'Completed') {
                const u = dbUsers.find(usr => usr.id === tx.userId);
                if (u) updateUser({ ...u, balance: u.balance + tx.coins, hasDeposited: true });
              }
              setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
            }}
            onProcessWithdrawal={(id, status) => setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t))}
            onSetWinGoNumberOverride={setOverrideWinGoNumber}
            onSetAviatorCrashOverride={setOverrideAviatorCrash} 
            onSetTRXDigitOverride={setOverrideTRXDigit}
            onSetDTResultOverride={setOverrideDTResult}
            onSetPlinkoIndexOverride={setOverridePlinkoIndex}
            onSetK3DiceOverride={setOverrideK3Dice}
            onSet5DDigitsOverride={setOverride5DDigits}
            onSetVortexResultOverride={setOverrideVortexResult}
            onSetCricketRunOverride={setOverrideCricketRun}
            onSetMinesLayoutOverride={setOverrideMinesLayout}
            onCreateGiftCode={(code, coins) => setGiftCodes(prev => [...prev, {code, coins}])}
            onDeleteGiftCode={(code) => setGiftCodes(prev => prev.filter(g => g.code !== code))}
            availableGiftCodes={giftCodes}
            onAddGameLink={(name, url) => setCustomGameLinks(prev => [...prev, {name, url}])}
            onDeleteGameLink={(url) => setCustomGameLinks(prev => prev.filter(l => l.url !== url))}
            customGameLinks={customGameLinks}
          />
        )}
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} userPhone={user.phone} />
        <ResultModal result={null} userProfit={0} hasBet={false} onClose={() => {}} />
      </div>
    </div>
  );
};

export default App;
