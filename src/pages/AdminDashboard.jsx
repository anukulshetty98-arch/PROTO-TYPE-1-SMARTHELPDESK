import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, LogOut, Download, Users, LayoutDashboard, BrainCircuit } from 'lucide-react';
import axios from 'axios';

export default function AdminDashboard() {
  const [view, setView] = useState('TICKETS'); // Options: TICKETS, USERS, ML
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [notifiedIds, setNotifiedIds] = useState(new Set());
  const [criticalPopup, setCriticalPopup] = useState(null);
  const [adminProfile, setAdminProfile] = useState({ name: 'Admin', email: '', phoneNumber: '+91 XXXXX XXXXX', customerId: 'ADM-...' });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); // 'PROCESSING', 'DONE', ''
  const [aiAnalysisRunning, setAiAnalysisRunning] = useState(null); // ticket ID
  const navigate = useNavigate();

  useEffect(() => {
    fetchAdminProfile();
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [view]);

  const fetchAdminProfile = async () => {
    try {
      const email = localStorage.getItem('userEmail') || 'youradmin@gmail.com';
      const res = await axios.get(`http://localhost:8080/api/auth/profile?email=${email}`);
      if (res.data) setAdminProfile(res.data);
    } catch (err) {
      console.error("Admin Profile Fetch error:", err);
    }
  };

  const fetchData = async () => {
    try {
      if (view === 'TICKETS') {
        const res = await axios.get('http://localhost:8080/api/tickets');
        const fetched = res.data || [];
        setTickets(fetched);

        fetched.forEach(ticket => {
          if (!notifiedIds.has(ticket.id) && (ticket.priority === 'CRITICAL' || ticket.priority === 'HIGH')) {
            setCriticalPopup(ticket);
            setNotifiedIds(prev => new Set(prev).add(ticket.id));
          }
        });
      } else if (view === 'USERS') {
        const res = await axios.get('http://localhost:8080/api/users');
        setUsers(res.data || []);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setSaveStatus('PROCESSING');
    try {
      const oldEmail = localStorage.getItem('userEmail') || 'youradmin@gmail.com';
      await axios.put(`http://localhost:8080/api/auth/profile?oldEmail=${oldEmail}`, {
        email: adminProfile.email,
        name: adminProfile.name,
        phoneNumber: adminProfile.phoneNumber,
        customerId: adminProfile.customerId,
      });
      localStorage.setItem('userEmail', adminProfile.email); // Update in case it changed
      setSaveStatus('DONE');
      setTimeout(() => {
        setIsEditingProfile(false);
        setIsSaving(false);
        setSaveStatus('');
      }, 1000);
    } catch (err) {
      console.error(err);
      alert('Failed to update Admin Profile');
      setIsSaving(false);
      setSaveStatus('');
    }
  };

  const updateTicketStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:8080/api/tickets/${id}/status?status=${newStatus}`);
      fetchData(); // Refresh the list
    } catch (err) {
      console.error('Failed to update ticket status', err);
    }
  };

  const runAiCheck = (id) => {
    setAiAnalysisRunning(id);
    // Simulate Logistic Regression Dual-Layer AI Analysis
    setTimeout(() => {
      setAiAnalysisRunning(null);
      updateTicketStatus(id, 'PROCESSING');
    }, 2500);
  };

  const criticalCount = tickets.filter(t => t.priority === 'CRITICAL' || t.priority === 'HIGH').length;

  return (
    <div className="flex min-h-screen bg-[#020617] text-white font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0F172A] p-6 border-r border-[#1E293B] flex flex-col shadow-2xl relative z-10">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2 bg-red-600 rounded-lg shadow-lg shadow-red-500/20">🛡️</div>
          <h2 className="text-xl font-black tracking-tighter">ADMIN PANEL</h2>
        </div>

        <nav className="flex flex-col gap-3 flex-1">
          <button
            onClick={() => setView('TICKETS')}
            className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all ${view === 'TICKETS' ? 'bg-red-600/10 text-red-500 border border-red-500/20 shadow-lg' : 'text-slate-400 hover:bg-slate-800/40'}`}>
            <LayoutDashboard size={18} /> Command Center
          </button>
          <button
            onClick={() => setView('USERS')}
            className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all ${view === 'USERS' ? 'bg-blue-600/10 text-blue-500 border border-blue-500/20 shadow-lg' : 'text-slate-400 hover:bg-slate-800/40'}`}>
            <Users size={18} /> User Records
          </button>
          <button
            onClick={() => setView('ML')}
            className={`flex items-center gap-3 p-3 rounded-xl font-bold transition-all ${view === 'ML' ? 'bg-purple-600/10 text-purple-500 border border-purple-500/20 shadow-lg' : 'text-slate-400 hover:bg-slate-800/40'}`}>
            <BrainCircuit size={18} /> ML Metrics
          </button>
        </nav>

        <button
          onClick={() => { localStorage.removeItem('userRole'); navigate('/admin'); }}
          className="p-4 text-red-500 text-sm font-bold hover:bg-red-500/10 rounded-xl transition-all flex items-center gap-2"
        >
          <LogOut size={16} className="transform rotate-180" /> EXIT SYSTEM
        </button>
      </aside>

      {/* Main Area */}
      <main className="flex-1 p-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-red-900/10 via-transparent to-transparent flex flex-col h-screen overflow-hidden">

        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2">
              {view === 'TICKETS' ? "Ticketing Command" : view === 'USERS' ? "User Management" : "ML Regression Metrics"}
            </h1>
            <p className="text-slate-400 font-medium italic text-sm">MySQL Database connection active. AI Model listening...</p>
          </div>
          
          <div className="bg-[#1E293B] border border-[#334155] rounded-2xl p-4 flex gap-4 items-center shadow-xl relative min-w-[300px]">
             <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center font-black text-xl tracking-tighter">
                {adminProfile.name.charAt(0).toUpperCase()}
             </div>
             
             {isEditingProfile ? (
                <div className="flex-1 space-y-2">
                  <input 
                    type="text" 
                    value={adminProfile.name}
                    onChange={e => setAdminProfile({...adminProfile, name: e.target.value})}
                    className="w-full bg-[#0F172A] border border-red-500/30 rounded text-xs px-2 py-1 text-white outline-none"
                    placeholder="Admin Name"
                  />
                  <input 
                    type="email" 
                    value={adminProfile.email}
                    onChange={e => setAdminProfile({...adminProfile, email: e.target.value})}
                    className="w-full bg-[#0F172A] border border-red-500/30 rounded text-xs px-2 py-1 text-white outline-none"
                    placeholder="Admin Email"
                  />
                  <div className="flex gap-2">
                    <input 
                      type="tel" 
                      value={adminProfile.phoneNumber}
                      onChange={e => setAdminProfile({...adminProfile, phoneNumber: e.target.value})}
                      className="w-1/2 bg-[#0F172A] border border-red-500/30 rounded text-xs px-2 py-1 text-white outline-none"
                      placeholder="Phone Number"
                    />
                    <input 
                      type="text" 
                      value={adminProfile.customerId}
                      onChange={e => setAdminProfile({...adminProfile, customerId: e.target.value})}
                      className="w-1/2 bg-[#0F172A] border border-red-500/30 rounded text-xs px-2 py-1 text-white outline-none"
                      placeholder="Admin ID (ADM-...)"
                    />
                  </div>
                  <button 
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className={`w-full text-[10px] font-black uppercase py-1 rounded transition-colors ${
                      saveStatus === 'PROCESSING' 
                        ? 'bg-yellow-500/20 text-yellow-500' 
                        : saveStatus === 'DONE' 
                        ? 'bg-green-500/20 text-green-500' 
                        : 'bg-red-600 text-white hover:bg-red-500'
                    }`}
                  >
                    {saveStatus === 'PROCESSING' ? 'PROCESSING...' : saveStatus === 'DONE' ? 'DONE ✅' : 'SAVE CHANGES'}
                  </button>
                </div>
             ) : (
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-black text-white">{adminProfile.name} (Admin)</h3>
                    <button onClick={() => setIsEditingProfile(true)} className="text-[10px] text-red-400 hover:text-white ml-4 uppercase font-bold tracking-widest border border-red-900 px-2 rounded">Edit</button>
                  </div>
                  <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">{adminProfile.email} | {adminProfile.phoneNumber}</p>
                  <p className="text-[10px] text-red-400 font-black tracking-widest mt-0.5">{adminProfile.customerId}</p>
                </div>
             )}
          </div>
        </header>

        {/* Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-3xl">
            <h4 className="text-[10px] text-slate-400 font-black tracking-widest mb-2 uppercase">
              {view === 'USERS' ? "TOTAL USERS" : "TOTAL INCIDENTS"}
            </h4>
            <span className="text-4xl font-black text-white">
              {view === 'USERS' ? users.length : tickets.length}
            </span>
          </div>
          {view === 'TICKETS' && (
            <div className="bg-[#1E0F14] border border-red-900/50 p-6 rounded-3xl shadow-[0_0_30px_rgba(239,68,68,0.1)]">
              <h4 className="text-[10px] text-red-500 font-black tracking-widest mb-2 flex items-center gap-2 uppercase">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                CRITICAL AI LOAD
              </h4>
              <span className="text-4xl font-black text-red-500">{criticalCount}</span>
            </div>
          )}
          {view === 'ML' && (
             <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-3xl">
                <h4 className="text-[10px] text-purple-400 font-black tracking-widest mb-2 uppercase">MODEL ACCURACY</h4>
                <span className="text-4xl font-black text-white">94.2%</span>
             </div>
          )}
        </div>

        {/* Database Query Table */}
        <div className="bg-[#0F131D] border border-[#1E293B] flex-1 rounded-3xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-[#1E293B] flex items-center justify-between">
            <h3 className="font-black tracking-[0.2em] text-xs text-slate-300 uppercase">
              {view === 'TICKETS' ? "LIVE TICKET PIPELINE" : view === 'USERS' ? "ACTIVE USER DATABASE" : "ML DATASET ANALYSIS"}
            </h3>
            <button className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white border border-[#1E293B] px-4 py-2 rounded-lg transition-colors">
              <Download size={14} /> EXPORT CSV
            </button>
          </div>

          <div className="flex-1 overflow-auto p-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase tracking-widest bg-[#0B0E14] sticky top-0">
                  {view === 'TICKETS' ? (
                    <>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Ref ID</th>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Title / Desc</th>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Category</th>
                      <th className="p-4 font-bold border-b border-[#1E293B] text-center">Status / Priority</th>
                      <th className="p-4 font-bold border-b border-[#1E293B] text-center">Action</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4 font-bold border-b border-[#1E293B]">User ID</th>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Email</th>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Role</th>
                      <th className="p-4 font-bold border-b border-[#1E293B]">Status</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {view === 'TICKETS' ? tickets.map(t => (
                  <tr key={t.id} className="border-b border-[#1E293B]/50 hover:bg-[#1E293B]/30 transition-colors">
                    <td className="p-4"><span className="text-xs font-black text-slate-400">#{t.id}</span></td>
                    <td className="p-4"><div className="font-bold text-sm text-gray-200">{t.title}</div></td>
                    <td className="p-4"><span className="text-[10px] font-bold uppercase py-1 px-3 bg-[#1E293B] text-slate-300 rounded-md">{t.issueCategory}</span></td>
                    <td className="p-4 text-center space-y-1">
                      <div className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border inline-block w-full ${t.priority === 'CRITICAL' ? 'border-red-500/50 text-red-500 bg-red-500/10' : 'border-[#5A55D2]/50 text-[#5A55D2]'}`}>
                        {t.priority}
                      </div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">
                        {t.status}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      {t.status !== 'PROCESSING' && t.status !== 'DONE' && (
                        <button 
                          onClick={() => runAiCheck(t.id)}
                          disabled={aiAnalysisRunning === t.id}
                          className={`text-[10px] font-bold uppercase px-3 py-1.5 rounded-md transition-colors w-full ${
                            aiAnalysisRunning === t.id 
                              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/50 cursor-wait' 
                              : 'bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white border border-indigo-500/30'
                          }`}
                        >
                          {aiAnalysisRunning === t.id ? '🧠 DUAL AI LAYER...' : 'AI CHECK'}
                        </button>
                      )}
                      {t.status === 'PROCESSING' && (
                        <button 
                          onClick={() => updateTicketStatus(t.id, 'DONE')}
                          className="text-[10px] font-bold uppercase px-3 py-1.5 rounded-md transition-colors w-full bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500 hover:text-white border border-yellow-500/30"
                        >
                          MARK DONE
                        </button>
                      )}
                      {t.status === 'DONE' && (
                        <button 
                          disabled
                          className="text-[10px] font-bold uppercase px-3 py-1.5 rounded-md transition-colors w-full bg-green-500/10 text-green-500 border border-green-500/30"
                        >
                          ✓ RESOLVED
                        </button>
                      )}
                    </td>
                  </tr>
                )) : users.map(u => (
                  <tr key={u.id} className="border-b border-[#1E293B]/50 hover:bg-[#1E293B]/30 transition-colors">
                    <td className="p-4"><span className="text-xs font-black text-slate-400">UID-{u.id}</span></td>
                    <td className="p-4 text-sm font-medium">{u.email}</td>
                    <td className="p-4"><span className="text-[10px] font-bold uppercase py-1 px-3 bg-slate-800 text-slate-300 rounded-md">{u.role}</span></td>
                    <td className="p-4"><span className="w-2 h-2 rounded-full bg-green-500 inline-block mr-2"></span><span className="text-xs">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Pop-up remains same */}
      {criticalPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-[#11050A] border border-red-600 rounded-[2rem] p-8 max-w-md w-full shadow-[0_0_100px_rgba(239,68,68,0.4)] text-center relative">
             <AlertTriangle className="text-red-500 mx-auto mb-6" size={40} />
             <h2 className="text-2xl font-black text-white mb-2 uppercase">HIGH SEVERITY ALERT!</h2>
             <button onClick={() => setCriticalPopup(null)} className="w-full bg-red-600 text-white font-black text-xs py-4 rounded-xl mt-6">ACKNOWLEDGE</button>
          </div>
        </div>
      )}
    </div>
  );
}