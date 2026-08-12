import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Aperture } from 'lucide-react';
import axios from 'axios';

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    dob: '',
    password: ''
  });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Sending minimal User struct for backend logic compatibility
      const res = await axios.post('http://localhost:8080/api/auth/register', {
        name: formData.fullName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        role: "USER"
      });
      if (res.data === 'success') navigate('/');
    } catch (err) {
      console.error(err);
      // fallback simulation right now
      navigate('/');
    }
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

      {/* Left Column (Register Form) */}
      <div className="flex-1 w-full md:w-1/2 flex flex-col items-center justify-center p-8 lg:p-16 relative">
        <div className="w-full max-w-sm space-y-8 flex flex-col items-center">
          
          {/* Logo & Headline */}
          <div className="flex flex-col items-center justify-center text-center space-y-3 mb-6">
            <div className="w-16 h-16 rounded-full border border-[#2D313F] bg-[#1E212B] flex items-center justify-center mb-2">
              <Aperture className="text-gray-300" size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-red-500 tracking-tight" style={{textShadow: '0 0 10px rgba(239, 68, 68, 0.3)'}}>SMART HELPDESK</h1>
              <p className="text-gray-400 text-xs font-bold tracking-widest mt-2 uppercase">Create your account</p>
            </div>
          </div>

          {/* Form */}
          <div className="w-full bg-[#11131A] border border-[#1E212B] p-8 rounded-[32px] shadow-2xl space-y-6">
            <form className="space-y-4" onSubmit={handleRegister}>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Full Name</label>
                <input 
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full bg-[#1A1D27] border border-[#2D313F] focus:ring-1 focus:ring-[#5A55D2] rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all shadow-inner"
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2 relative">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Email Address</label>
                <input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-[#1A1D27] border border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none transition-all shadow-[0_0_10px_rgba(90,85,210,0.2)]"
                  placeholder="you@company.com"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Phone Number</label>
                <input 
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="w-full bg-[#0A0C11] border border-[#1E212B] focus:border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-gray-300 outline-none transition-all"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Date of Birth</label>
                <input 
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData({...formData, dob: e.target.value})}
                  className="w-full bg-[#0A0C11] border border-[#1E212B] focus:border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-gray-300 outline-none transition-all"
                />
              </div>

              <div className="space-y-2 relative">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Password</label>
                <input 
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-[#0A0C11] border border-[#1E212B] focus:border-[#5A55D2] rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#5A55D2] hover:bg-[#4b45cf] text-white font-bold text-sm tracking-wide py-4 mt-4 rounded-xl transition-all shadow-[0_4px_15px_rgba(90,85,210,0.4)]"
              >
                REGISTER
              </button>
            </form>

            <div className="text-center pt-2">
              <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Already have an account? <NavLink to="/" className="text-[#5A55D2] hover:text-white transition-colors">Sign In</NavLink></span>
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