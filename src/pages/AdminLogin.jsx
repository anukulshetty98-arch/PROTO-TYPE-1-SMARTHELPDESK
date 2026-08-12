import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import axios from 'axios';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/auth/login', { 
        email, 
        password 
      });
      if (res.data === 'ADMIN') {
        localStorage.setItem('userRole', 'ADMIN');
        localStorage.setItem('userEmail', email);
        navigate('/admin-dashboard');
      } else {
        alert('Invalid Admin Credentials or Role');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to MySQL backend.');
    }
  };

  return (
    <div className="min-h-screen bg-[#06080F] flex flex-col items-center justify-center font-sans text-gray-100 p-6 relative">
      {/* Return to user portal */}
      <div className="absolute top-6 left-6 z-10">
        <NavLink to="/" className="text-gray-400 hover:text-white text-xs font-bold uppercase tracking-widest border border-[#2D313F] px-4 py-2 rounded-full backdrop-blur-sm bg-[#13161F]/50">
          ← Back to User Login
        </NavLink>
      </div>

      <div className="w-full max-w-sm space-y-6 flex flex-col items-center">
        <div className="flex flex-col items-center justify-center text-center space-y-3 mb-4">
          <div className="w-20 h-20 rounded-2xl border border-red-900 bg-[#1E0F14] flex items-center justify-center mb-2 shadow-[0_0_25px_rgba(239,68,68,0.2)]">
            <ShieldAlert className="text-red-500" size={40} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">ADMIN PORTAL</h1>
            <p className="text-red-500 text-[10px] font-black tracking-[0.3em] mt-2 uppercase">Restricted Access</p>
          </div>
        </div>

        <div className="w-full bg-[#11131A] border border-red-900/30 p-8 rounded-[32px] shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none"></div>

          <form className="space-y-6 relative z-10" onSubmit={handleAdminLogin}>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Admin Email</label>
              <input 
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#1A1D27] border border-[#2D313F] focus:border-red-500 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all shadow-inner"
                placeholder="youradmin@gmail.com"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Security Key (Password)</label>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0A0C11] border border-[#1E212B] focus:border-red-500 rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-red-600 hover:bg-red-500 text-white font-black text-xs tracking-[0.2em] uppercase py-4 mt-2 rounded-xl transition-all shadow-[0_4px_15px_rgba(239,68,68,0.3)]"
            >
              AUTHENTICATE
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
