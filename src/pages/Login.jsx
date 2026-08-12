import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Aperture } from 'lucide-react';
import axios from 'axios';
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:8080/api/auth/login', { 
        email, 
        password 
      });
      
      if (res.data === 'USER' || res.data === 'ADMIN') {
        localStorage.setItem('userEmail', email);
        const namePart = email.split('@')[0];
        localStorage.setItem('userName', namePart.charAt(0).toUpperCase() + namePart.slice(1));
        localStorage.setItem('userRole', res.data);
        
        if (res.data === 'ADMIN') {
          navigate('/admin-dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        alert('Invalid email or password.');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to MySQL backend.');
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const token = credentialResponse.credential;
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      const res = await axios.post('http://localhost:8080/api/auth/google-login', {
        email: payload.email,
        name: payload.name,
      });

      if (res.data === 'USER') {
        localStorage.setItem('userEmail', payload.email);
        localStorage.setItem('userName', payload.name || payload.email.split('@')[0]);
        localStorage.setItem('userRole', 'USER');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Google Auth Error", err);
      alert('Failed to authenticate Google account with Backend.');
    }
  };

  const handleGoogleError = () => {
    console.error('Login Failed');
  };

  return (
    <div className="min-h-screen bg-[#06080F] flex flex-col md:flex-row font-sans text-gray-100">
      
      {/* Floating Admin Button */}
      <div className="absolute top-6 right-6 md:right-[52%] z-10">
        <NavLink to="/admin" className="flex items-center gap-2 px-4 py-2 border border-[#2D313F] bg-[#13161F] bg-opacity-80 rounded-full text-xs font-semibold text-gray-300 hover:text-white transition-colors backdrop-blur-sm">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          ADMIN PORTAL
        </NavLink>
      </div>

      {/* Left Column (Login Form) */}
      <div className="flex-1 w-full md:w-1/2 flex flex-col items-center justify-center p-8 lg:p-16 relative">
        <div className="w-full max-w-sm space-y-8 flex flex-col items-center">
          
          {/* Logo & Headline */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 mb-6">
            <div className="w-16 h-16 rounded-full border border-[#2D313F] bg-[#1E212B] flex items-center justify-center mb-2">
              <Aperture className="text-gray-300" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-red-500 tracking-tight" style={{textShadow: '0 0 10px rgba(239, 68, 68, 0.3)'}}>SMART HELPDESK</h1>
              <p className="text-gray-400 text-xs font-bold tracking-widest mt-2 uppercase">User Access Portal</p>
            </div>
          </div>

          {/* Form Area */}
          <div className="w-full bg-[#11131A] border border-[#1E212B] p-8 rounded-[32px] shadow-2xl space-y-6 flex flex-col items-center">
            
            <p className="text-[10px] text-gray-500 font-bold tracking-widest uppercase text-center mb-4">
              Sign in with your registered email and password
            </p>

            <form className="space-y-5 w-full" onSubmit={handleLogin}>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Email Address</label>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#1A1D27] border border-[#2D313F] focus:border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all shadow-inner"
                  placeholder="name@company.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Password</label>
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0A0C11] border border-[#1E212B] focus:border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#5A55D2] hover:bg-[#4b45cf] text-white font-black text-xs tracking-[0.2em] uppercase py-4 mt-2 rounded-xl transition-all shadow-[0_4px_15px_rgba(90,85,210,0.3)]"
              >
                Sign In
              </button>
            </form>

            <div className="w-full flex items-center gap-4 my-2 opacity-50">
               <div className="flex-1 h-px bg-[#2D313F]"></div>
               <span className="text-[10px] uppercase tracking-widest text-[#2D313F] font-bold">OR</span>
               <div className="flex-1 h-px bg-[#2D313F]"></div>
            </div>

            <div className="w-full flex justify-center pb-2">
              <GoogleLogin 
                 onSuccess={handleGoogleSuccess} 
                 onError={handleGoogleError} 
                 theme="filled_black"
                 size="large"
                 text="signin_with"
                 shape="pill"
                 width="250"
              />
            </div>

            <div className="text-center w-full">
              <NavLink to="/register" className="text-xs text-gray-400 hover:text-white font-medium tracking-wide transition-colors">
                Don't have an account? <span className="text-[#5A55D2] font-semibold">Register here</span>
              </NavLink>
            </div>

          </div>
        </div>
      </div>

      {/* Right Column */}
      <div className="hidden md:block w-1/2 relative bg-[#131520]">
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#06080F] to-transparent"></div>
        <img 
          src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
          alt="Desk workspace" 
          className="object-cover w-full h-full opacity-40 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06080F] via-transparent to-transparent"></div>
        <div className="absolute inset-0 flex items-center justify-center opacity-30 mix-blend-overlay pointer-events-none">
          <h1 className="text-8xl font-black text-white leading-none tracking-tighter text-center">
            BLACK<br/>FRIDAY<br/>SALE
          </h1>
        </div>
      </div>
    </div>
  );
}