
import React, { useState } from 'react';

interface AuthModalProps {
  onLogin: (phone: string, password: string, isRegistering: boolean, referralCode?: string) => void;
}

export default function AuthModal({ onLogin }: AuthModalProps) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return alert("सही मोबाइल नंबर डालें!");
    if (password.length < 4) return alert("पासवर्ड कम से कम 4 अक्षर का हो!");
    if (isRegistering && password !== confirmPassword) return alert("पासवर्ड मैच नहीं हुए!");
    onLogin(phone, password, isRegistering, refCode);
  };

  return (
    <div className="min-h-screen bg-[#11131a] flex items-center justify-center p-6 text-white">
      <div className="w-full max-w-sm space-y-8 animate-in fade-in duration-700">
        <div className="text-center space-y-2">
          <div className="w-20 h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl font-orbitron text-4xl">R</div>
          <h1 className="text-3xl font-black font-orbitron tracking-tighter uppercase">Ritik Club</h1>
        </div>

        <div className="flex bg-white/5 p-1 rounded-2xl">
          <button onClick={() => setIsRegistering(false)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${!isRegistering ? 'bg-blue-600 shadow-lg' : 'text-gray-500'}`}>Login</button>
          <button onClick={() => setIsRegistering(true)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${isRegistering ? 'bg-blue-600 shadow-lg' : 'text-gray-500'}`}>Register</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="tel" placeholder="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-1 focus:ring-blue-500 outline-none" required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-1 focus:ring-blue-500 outline-none" required />
          {isRegistering && (
            <>
              <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-1 focus:ring-blue-500 outline-none" required />
              <input type="text" placeholder="Referral Code (Optional)" value={refCode} onChange={(e) => setRefCode(e.target.value.toUpperCase())} className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:ring-1 focus:ring-blue-500 outline-none" />
            </>
          )}
          <button type="submit" className="w-full bg-blue-600 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all">{isRegistering ? 'Register' : 'Login'}</button>
        </form>
      </div>
    </div>
  );
}
