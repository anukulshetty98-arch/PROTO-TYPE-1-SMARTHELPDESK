import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Mail, Phone, Building2, UserCircle, Edit2, Save } from 'lucide-react';
import axios from 'axios';

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); // 'PROCESSING', 'DONE', ''
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCustomerId, setEditCustomerId] = useState('');
  
  const [realName, setRealName] = useState(localStorage.getItem('userName') || 'User');
  const [realEmail, setRealEmail] = useState(localStorage.getItem('userEmail') || 'user@example.com');
  const [realPhone, setRealPhone] = useState('+91 XXXXX XXXXX');
  const [realCustomerId, setRealCustomerId] = useState('Fetching...');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const email = localStorage.getItem('userEmail');
        if (email) {
          const res = await axios.get(`http://localhost:8080/api/auth/profile?email=${email}`);
          if (res.data) {
            setRealName(res.data.name || localStorage.getItem('userName'));
            setRealEmail(res.data.email);
            setRealPhone(res.data.phoneNumber || '+91 XXXXX XXXXX');
            setRealCustomerId(res.data.customerId || 'PENDING-ID');
            setEditName(res.data.name || localStorage.getItem('userName'));
            setEditEmail(res.data.email);
            setEditPhone(res.data.phoneNumber || '');
            setEditCustomerId(res.data.customerId || '');
          }
        }
      } catch (e) {
        console.error("Failed to fetch profile", e);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('PROCESSING');
    
    try {
      const oldEmail = localStorage.getItem('userEmail');
      await axios.put(`http://localhost:8080/api/auth/profile?oldEmail=${oldEmail}`, {
        email: editEmail,
        name: editName,
        phoneNumber: editPhone,
        customerId: editCustomerId,
      });

      setRealName(editName);
      setRealEmail(editEmail); // Now strictly matches DB
      setRealPhone(editPhone);
      setRealCustomerId(editCustomerId);
      localStorage.setItem('userName', editName);
      localStorage.setItem('userEmail', editEmail);

      setSaveStatus('DONE');
      setTimeout(() => {
        setIsEditing(false);
        setIsSaving(false);
        setSaveStatus('');
      }, 1000);
    } catch (err) {
      console.error(err);
      alert('Failed to save profile');
      setIsSaving(false);
      setSaveStatus('');
    }
  };

  const displayTitle = isEditing ? editName : realName;
  const displayEmail = isEditing ? editEmail : realEmail;
  const displayPhone = isEditing ? editPhone : realPhone;
  const avatarLetter = (displayTitle || 'U').charAt(0).toUpperCase();

  return (
    <Layout>
      <div className="w-full flex items-center justify-center min-h-[70vh]">
        <div className="bg-[#13161F] border border-[#1E212B] rounded-[40px] p-10 max-w-2xl w-full shadow-2xl flex flex-col items-center relative">

          {/* Avatar Section */}
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-[#5A55D2] rounded-3xl flex items-center justify-center text-white font-black text-4xl shadow-[0_10px_30px_rgba(90,85,210,0.4)]">
              {avatarLetter}
            </div>
            <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 border-4 border-[#13161F] rounded-full"></div>
          </div>

          {/* Titles */}
          <div className="mb-10 w-full flex flex-col items-center">
            {isEditing ? (
              <input 
                type="text" 
                value={editName} 
                onChange={e => setEditName(e.target.value)} 
                className="text-3xl font-extrabold text-white tracking-tight bg-[#0A0C11] border border-[#5A55D2] rounded-lg px-4 py-2 text-center outline-none"
                placeholder="Enter your name"
              />
            ) : (
              <h2 className="text-3xl font-extrabold text-white tracking-tight">{displayTitle}</h2>
            )}
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-10">

            <div className="bg-[#0B0E14] border border-[#1E212B] rounded-2xl p-5 flex flex-col">
              <div className="flex items-center gap-2 mb-2 group">
                <Mail size={14} className="text-gray-500" />
                <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">Email Address</span>
              </div>
              {isEditing ? (
                <input 
                  type="email" 
                  value={editEmail} 
                  onChange={e => setEditEmail(e.target.value)} 
                  className="text-sm font-semibold text-white bg-[#1A1D27] border border-[#5A55D2] rounded-md px-2 py-1 outline-none w-full"
                />
              ) : (
                <p className="text-sm font-semibold text-gray-200 indent-6 break-all">{displayEmail}</p>
              )}
            </div>

            <div className="bg-[#0B0E14] border border-[#1E212B] rounded-2xl p-5 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <Phone size={14} className="text-gray-500" />
                <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">Phone Number</span>
              </div>
              {isEditing ? (
                <input 
                  type="tel" 
                  value={editPhone} 
                  onChange={e => setEditPhone(e.target.value)} 
                  className="text-sm font-semibold text-white bg-[#1A1D27] border border-[#5A55D2] rounded-md px-2 py-1 outline-none w-full"
                />
              ) : (
                <p className="text-sm font-semibold text-gray-200 indent-6">{displayPhone}</p>
              )}
            </div>



            <div className="bg-[#0B0E14] border border-[#1E212B] rounded-2xl p-5 flex flex-col items-center justify-center md:col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <UserCircle size={14} className="text-gray-500" />
                <span className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">Customer ID</span>
              </div>
              {isEditing ? (
                <input 
                  type="text" 
                  value={editCustomerId} 
                  onChange={e => setEditCustomerId(e.target.value)} 
                  className="text-sm font-semibold text-white bg-[#1A1D27] border border-[#5A55D2] rounded-md px-2 py-1 outline-none text-center"
                  placeholder="e.g. CUST-12345"
                />
              ) : (
                <p className="text-[15px] font-black tracking-widest text-[#5A55D2]">{realCustomerId}</p>
              )}
            </div>

          </div>

          {/* Action */}
          {isEditing ? (
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className={`flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] transition-colors px-6 py-3 rounded-full border ${
                saveStatus === 'PROCESSING' 
                  ? 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10'
                  : saveStatus === 'DONE'
                  ? 'text-green-500 border-green-500/30 bg-green-500/10'
                  : 'text-[#5A55D2] border-[#5A55D2]/30 bg-[#5A55D2]/10 hover:text-white'
              }`}
            >
              {saveStatus === 'PROCESSING' && <span>Processing...</span>}
              {saveStatus === 'DONE' && <span>Done ✅</span>}
              {saveStatus === '' && <><Save size={14} /> Save Changes</>}
            </button>
          ) : (
            <button 
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 text-[10px] font-extrabold uppercase text-gray-500 tracking-[0.2em] hover:text-white transition-colors"
            >
              <Edit2 size={14} /> Edit Account Settings
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
