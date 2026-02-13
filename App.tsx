
import React, { useState, useEffect } from 'react';
import { Tab, UserState, GameType, GameMode, Transaction, UserBet, GameResult, ColorType, BigSmallType } from './types.ts';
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
import AviaMasterGame from './views/AviaMasterGame.tsx';
import ReferralView from './views/ReferralView.tsx';
import ResultModal from './components/ResultModal.tsx';

const ADMIN_PHONE = "6207559408";

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [activeMode, setActiveMode] = useState<GameMode>('30sec');
  
  // WinGo Global State
  const [winGoTimeLeft, setWinGoTimeLeft] = useState(30);
  const [winGoPeriod, setWinGoPeriod] = useState("");
  const [winGoResults, setWinGoResults] = useState<GameResult[]>(() => {
    const saved = localStorage.getItem('ritik_club_wingo_res');
    return saved ? JSON.parse(saved) : [];
  });
  const [lastWinGoProfit, setLastWinGoProfit] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [lastProcessedResult, setLastProcessedResult] = useState<GameResult | null>(null);

  // Admin Overrides
  const [overrideWinGoNumber, setOverrideWinGoNumber] = useState<number | null>(null);

  // Storage logic
  const [dbUsers, setDbUsers] = useState<UserState[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_db');
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<UserState | null>(() => {
    const saved = localStorage.getItem('ritik_club_v2_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_tx');
    return saved ? JSON.parse(saved) : [];
  });

  const [allBets, setAllBets] = useState<UserBet[]>(() => {
    const saved = localStorage.getItem('ritik_club_v2_bets');
    return saved ? JSON.parse(saved) : [];
  });

  // Global WinGo Timer Logic
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const seconds = now.getSeconds();
      
      // 30 second cycle logic
      const cycle = 30;
      const remaining = cycle - (seconds % cycle);
      setWinGoTimeLeft(remaining);

      // Period ID Generation (YYYYMMDD + sequence)
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
      const totalSecondsInDay = (now.getHours() * 3600) + (now.getMinutes() * 60) + seconds;
      const periodSeq = Math.floor(totalSecondsInDay / cycle).toString().padStart(4, '0');
      const currentPeriod = dateStr + periodSeq;
      
      if (currentPeriod !== winGoPeriod) {
        if (winGoPeriod !== "") {
          processWinGoResult(winGoPeriod);
        }
        setWinGoPeriod(currentPeriod);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [winGoPeriod]);

  const processWinGoResult = (periodToProcess: string) => {
    let winningNum = overrideWinGoNumber !== null ? overrideWinGoNumber : Math.floor(Math.random() * 10);
    setOverrideWinGoNumber(null); 

    const colors = COLORS_BY_NUMBER[winningNum] as ColorType[];
    const bigSmall: BigSmallType = winningNum >= 5 ? 'Big' : 'Small';

    const newResult: GameResult = {
      id: "RES" + Date.now(),
      period: periodToProcess,
      number: winningNum,
      colors,
      bigSmall,
      timestamp: Date.now()
    };

    setWinGoResults(prev => {
      const updated = [newResult, ...prev].slice(0, 50);
      localStorage.setItem('ritik_club_wingo_res', JSON.stringify(updated));
      return updated;
    });

    setLastProcessedResult(newResult);

    setAllBets(prev => {
      let totalProfit = 0;
      const updatedBets = prev.map(bet => {
        if (bet.game === GameType.WINGO && bet.period === periodToProcess && bet.status === 'Pending') {
          let isWin = false;
          let payout = 0;

          if (typeof bet.selection === 'number') {
            isWin = bet.selection === winningNum;
            payout = isWin ? bet.amount * 9 : 0;
          } else if (Object.values(ColorType).includes(bet.selection)) {
            isWin = colors.includes(bet.selection);
            if (isWin) {
              if (bet.selection === ColorType.VIOLET) payout = bet.amount * 4.5;
              else if ((winningNum === 0 || winningNum === 5) && (bet.selection === ColorType.RED || bet.selection === ColorType.GREEN)) payout = bet.amount * 1.5;
              else payout = bet.amount * 2;
            }
          } else if (bet.selection === 'Big' || bet.selection === 'Small') {
            isWin = bet.selection === bigSmall;
            payout = isWin ? bet.amount * 1.98 : 0;
          }

          if (isWin) totalProfit += payout;
          return { ...bet, status: isWin ? 'Win' : 'Loss', payout };
        }
        return bet;
      });

      if (totalProfit > 0 && user) {
        setLastWinGoProfit(totalProfit);
        setShowResultModal(true);
        updateUser({ ...user, balance: user.balance + totalProfit });
      } else if (totalProfit === 0 && prev.some(b => b.game === GameType.WINGO && b.period === periodToProcess)) {
        setLastWinGoProfit(0);
        setShowResultModal(true);
      }

      return updatedBets;
    });
  };

  useEffect(() => {
    localStorage.setItem('ritik_club_v2_db', JSON.stringify(dbUsers));
    localStorage.setItem('ritik_club_v2_session', JSON.stringify(user));
    localStorage.setItem('ritik_club_v2_tx', JSON.stringify(transactions));
    localStorage.setItem('ritik_club_v2_bets', JSON.stringify(allBets));
  }, [dbUsers, user, transactions, allBets]);

  const handleAuth = (phone: string, password: string, isRegistering: boolean, referralCode?: string) => {
    if (isRegistering) {
      const alreadyExists = dbUsers.some(u => u.phone === phone);
      if (alreadyExists) {
        alert("यह नंबर पहले से रजिस्टर है! लॉगिन करें।");
        return;
      }
      const newUser: UserState = {
        id: "U" + Math.floor(100000 + Math.random() * 900000),
        phone,
        password,
        balance: INITIAL_BALANCE,
        referralCode: referralCode || "RC" + Math.floor(1000 + Math.random() * 9000),
        vipLevel: 1,
        totalTurnover: 0,
        hasDeposited: false
      };
      setDbUsers(prev => [...prev, newUser]);
      setUser(newUser);
    } else {
      const found = dbUsers.find(u => u.phone === phone && u.password === password);
      if (!found) {
        alert("गलत नंबर या पासवर्ड!");
        return;
      }
      setUser(found);
    }
  };

  const updateUser = (updated: UserState) => {
    setUser(updated);
    setDbUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
  };

  const handleBet = (betData: any) => {
    if (!user || user.balance < betData.amount) {
      alert("Insufficient balance!");
      return null;
    }
    const newBet: UserBet = {
      id: "B" + Math.floor(100000 + Math.random() * 900000),
      game: betData.game || GameType.WINGO,
      period: betData.period || (betData.game === GameType.WINGO ? winGoPeriod : "LATEST"),
      mode: activeMode,
      amount: betData.amount,
      selection: betData.selection,
      status: 'Pending',
      timestamp: Date.now()
    };
    setAllBets(prev => [newBet, ...prev]);
    updateUser({ ...user, balance: user.balance - betData.amount, totalTurnover: user.totalTurnover + betData.amount });
    return newBet.id;
  };

  const handleWin = (betId: string, payout: number) => {
    setAllBets(prev => prev.map(b => b.id === betId ? { ...b, status: payout > 0 ? 'Win' : 'Loss', payout } : b));
    if (user && payout > 0) {
      updateUser({ ...user, balance: user.balance + payout });
    }
  };

  const renderGame = () => {
    if (!user) return null;
    
    switch (activeGame) {
      case GameType.WINGO:
        return (
          <WinGoGame 
            onBack={() => setActiveGame(null)} 
            balance={user.balance} 
            activeMode={activeMode} 
            setActiveMode={setActiveMode} 
            period={winGoPeriod} 
            timeLeft={winGoTimeLeft} 
            results={winGoResults} 
            onBet={handleBet} 
            userBets={allBets.filter(b => b.game === GameType.WINGO)} 
            lastProfit={lastWinGoProfit} 
            triggerWinLossAnimation={false} 
            onWinLossAnimationComplete={() => {}} 
            overrideNumber={overrideWinGoNumber} 
          />
        );
      case GameType.AVIATOR:
        return <AviatorGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.AVIATOR)} overrideCrashPoint={null} onSetOverrideCrashPoint={() => {}} />;
      case GameType.AVIA_MASTER:
        return <AviaMasterGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.AVIA_MASTER)} />;
      case GameType.MINES:
        return <MinesGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.MINES)} generateMinesLayout={(p, count) => [1, 5, 10, 15, 20].slice(0, count)} />;
      case GameType.CHICKEN_ROAD_2:
        return <ChickenRoad2 onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.CHICKEN_ROAD_2)} />;
      case GameType.VORTEX:
        return <VortexGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.VORTEX)} overrideResult={null} onSetOverrideResult={() => {}} />;
      case GameType.CRICKET:
        return <CricketGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.CRICKET)} overrideNextRun={null} onSetOverrideNextRun={() => {}} />;
      case GameType.K3:
        return <K3Game onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.K3)} overrideK3Dice={null} onSetOverrideK3Dice={() => {}} />;
      case GameType.D5:
        return <D5Game onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.D5)} override5DDigits={null} onSetOverride5DDigits={() => {}} />;
      case GameType.TRX:
        return <TRXGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.TRX)} overrideTRXDigit={null} onSetOverrideTRXDigit={() => {}} />;
      case GameType.DRAGON_TIGER:
        return <DragonTigerGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.DRAGON_TIGER)} overrideDTResult={null} onSetOverrideDTResult={() => {}} />;
      case GameType.PLINKO:
        return <PlinkoGame onBack={() => setActiveGame(null)} balance={user.balance} onBet={handleBet} onWin={handleWin} userBets={allBets.filter(b => b.game === GameType.PLINKO)} overridePlinkoIndex={null} onSetOverridePlinkoIndex={() => {}} />;
      default:
        return null;
    }
  };

  if (!user) return <AuthModal onLogin={handleAuth} />;

  return (
    <div className="min-h-screen bg-[#11131a] text-white flex justify-center selection:bg-blue-500/30">
      <div className="w-full max-w-md pb-20 relative h-screen overflow-y-auto no-scrollbar shadow-2xl bg-[#11131a]">
        
        {activeTab === Tab.HOME && !activeGame && (
          <HomeView user={user} onSelectGame={setActiveGame} notice="Ritik Club Official: Join the best simulation arena! Withdrawals processed within 10 minutes." />
        )}

        {activeTab === Tab.HOME && activeGame && renderGame()}

        {activeTab === Tab.LEADERBOARD && (
          <LeaderboardView members={dbUsers.map(u => ({ id: u.id, phone: u.phone, totalTurnover: u.totalTurnover }))} currentUser={user} />
        )}

        {activeTab === Tab.WALLET && (
          <WalletView 
            balance={user.balance} 
            hasDeposited={user.hasDeposited} 
            onDeposit={(utr, amt, userUpi, ss) => {
              const tx: Transaction = { 
                id: "TX"+Date.now(), userId: user.id, type: 'Deposit', amount: amt, coins: amt*10, status: 'Pending', timestamp: Date.now(), utr, userUpiId: userUpi, screenshotUrl: ss
              };
              setTransactions(prev => [tx, ...prev]);
              alert("डिपॉजिट रिक्वेस्ट भेज दी गई है।");
            }} 
            onWithdrawalRequest={(coins, upi, tds) => {
              const tx: Transaction = { id: "TX"+Date.now(), userId: user.id, type: 'Withdrawal', coins, status: 'Pending', timestamp: Date.now(), upiId: upi, tdsAmount: tds };
              setTransactions(prev => [tx, ...prev]);
              updateUser({ ...user, balance: user.balance - coins });
              alert("विड्राल रिक्वेस्ट भेज दी गई है।");
            }} 
            transactions={transactions.filter(t => t.userId === user.id)} 
          />
        )}

        {activeTab === Tab.HISTORY && (
          <ReferralView user={user} />
        )}

        {activeTab === Tab.PROFILE && (
          <ProfileView user={user} setTab={setActiveTab} onUpdateUser={updateUser} onRedeemGiftCode={() => {}} />
        )}

        {activeTab === Tab.ADMIN && user.phone === ADMIN_PHONE && (
          <AdminView 
             tdsPool={0} allUsers={dbUsers} leaderboardMembers={[]} 
             pendingDepositRequests={transactions.filter(t => t.type === 'Deposit' && t.status === 'Pending')} 
             pendingWithdrawalRequests={transactions.filter(t => t.type === 'Withdrawal' && t.status === 'Pending')}
             onProcessDeposit={(id, status) => {
                const tx = transactions.find(t => t.id === id);
                if (tx && status === 'Completed') {
                   const u = dbUsers.find(usr => usr.id === tx.userId);
                   if (u) {
                      const updated = { ...u, balance: u.balance + tx.coins, hasDeposited: true };
                      setDbUsers(prev => prev.map(usr => usr.id === u.id ? updated : usr));
                      if (user.id === u.id) setUser(updated);
                   }
                }
                setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
             }}
             onProcessWithdrawal={(id, status) => {
                setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
             }}
             onUpdateNotice={() => {}} currentNotice="Ritik Club Official" onRewardUser={() => {}} 
             onSetWinGoNumberOverride={setOverrideWinGoNumber} 
             overrideWinGoNumber={overrideWinGoNumber} 
             userBets={allBets}
             // placeholders to satisfy props
             onSetAviatorCrashOverride={()=>{}} aviatorPeriodData={{period:'', deterministicCrash:''}}
             onSetCricketRunOverride={()=>{}} cricketPeriodData={{period:'', deterministicRun:0}}
             onSetVortexResultOverride={()=>{}} vortexPeriodData={{period:'', deterministicResult:0}}
             onSetK3DiceOverride={()=>{}} onSet5DDigitsOverride={()=>{}} onSetTRXDigitOverride={()=>{}}
             onSetDTResultOverride={()=>{}} onSetPlinkoIndexOverride={()=>{}}
             minesLayoutGenerator={() => []} chickenObstaclesGenerator={() => []}
             onCreateGiftCode={()=>{}} onDeleteGiftCode={()=>{}} availableGiftCodes={[]}
          />
        )}

        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} userPhone={user.phone} />
        
        <ResultModal 
          result={lastProcessedResult} 
          userProfit={lastWinGoProfit} 
          hasBet={allBets.some(b => b.game === GameType.WINGO && b.period === lastProcessedResult?.period)} 
          onClose={() => setShowResultModal(false)} 
        />
      </div>
    </div>
  );
};

export default App;
