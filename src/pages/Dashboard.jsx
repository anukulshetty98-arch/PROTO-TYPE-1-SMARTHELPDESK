import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import Layout from '../components/Layout';
import { AlertCircle, Clock, CheckCircle2, RefreshCw } from 'lucide-react';
import axios from 'axios';

export default function Dashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const storedName = localStorage.getItem('userName') || 'User';
  const firstName = storedName.split(' ')[0];
  const avatarLetter = storedName.charAt(0).toUpperCase();

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const email = localStorage.getItem('userEmail');
      const res = await axios.get(`http://localhost:8080/api/tickets?email=${encodeURIComponent(email)}`);
      setTickets(res.data || []);
    } catch (err) {
      console.error('Could not fetch tickets:', err);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteTicket = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this ticket?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/tickets/${id}`);
      fetchTickets(); // Refresh list after deletion
    } catch (err) {
      console.error('Could not delete ticket:', err);
      alert('Failed to delete the ticket.');
    }
  };

  // Compute stats from real data
  const openCount = tickets.filter(t => t.status === 'Open' || t.status === 'OPEN').length;
  const inProgressCount = tickets.filter(t => t.status === 'In Progress' || t.status === 'IN PROGRESS').length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved' || t.status === 'RESOLVED').length;

  const stats = [
    { label: 'OPEN TICKETS', value: openCount, icon: AlertCircle, color: 'text-red-500' },
    { label: 'IN PROGRESS', value: inProgressCount, icon: Clock, color: 'text-yellow-500' },
    { label: 'RESOLVED', value: resolvedCount, icon: CheckCircle2, color: 'text-green-500' },
  ];

  const priorityColor = (priority) => {
    const p = (priority || '').toUpperCase();
    if (p === 'CRITICAL') return 'bg-red-500';
    if (p === 'HIGH') return 'bg-orange-500';
    if (p === 'MEDIUM') return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const statusDot = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'open') return 'bg-yellow-500';
    if (s === 'in progress') return 'bg-orange-500';
    if (s === 'resolved') return 'bg-green-500';
    return 'bg-gray-500';
  };

  // Show most recent 5 tickets
  const recentTickets = [...tickets].slice(-5).reverse();

  return (
    <Layout>
      <div className="flex flex-col gap-8 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-white mb-1">Welcome back, {firstName}!</h1>
            <p className="text-sm font-medium text-gray-400">Monitor your active support requests here.</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <button 
              onClick={fetchTickets} 
              className="p-2 rounded-xl border border-[#2D313F] text-gray-500 hover:text-white hover:border-[#5A55D2] transition-all"
              title="Refresh"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <div className="text-right">
              <div className="text-white font-bold text-sm tracking-wide">{storedName}</div>
              <div className="text-xs text-gray-400 font-semibold tracking-wider uppercase">Customer</div>
            </div>
            <div className="w-10 h-10 bg-[#5A55D2] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
              {avatarLetter}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-[#13161F] p-6 rounded-2xl flex flex-col gap-6 shadow-md border border-[#1E212B]">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-[#0B0E14] border border-[#1E212B] ${stat.color}`}>
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-1">{stat.label}</div>
                  <div className="text-4xl font-extrabold text-white">
                    {loading ? <span className="text-2xl text-gray-600 animate-pulse">—</span> : stat.value}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Table Section */}
        <div className="mt-4 flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-[#2D313F] pb-4">
            <h2 className="text-sm font-bold text-gray-300 tracking-widest uppercase">Your Recent Tickets</h2>
            <NavLink to="/history" className="text-sm font-bold text-[#5A55D2] hover:text-[#4b45cf] uppercase tracking-wide">
              View All History
            </NavLink>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="text-[10px] uppercase font-extrabold text-[#2D313F] tracking-widest border-b border-[#1E212B]">
                <tr>
                  <th className="pb-4 px-4 font-bold text-gray-500">Ticket ID</th>
                  <th className="pb-4 px-4 font-bold text-gray-500">Subject</th>
                  <th className="pb-4 px-4 font-bold text-gray-500">Priority</th>
                  <th className="pb-4 px-4 font-bold text-gray-500">Status</th>
                  <th className="pb-4 px-4 font-bold text-gray-500 text-right">Date</th>
                  <th className="pb-4 px-4 font-bold text-gray-500 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E212B]">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-600 font-semibold animate-pulse">
                      Fetching live tickets...
                    </td>
                  </tr>
                ) : recentTickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-600 font-semibold">
                      No tickets yet. <NavLink to="/raise-ticket" className="text-[#5A55D2] underline">Raise one now →</NavLink>
                    </td>
                  </tr>
                ) : recentTickets.map((row, i) => (
                  <tr key={i} className="hover:bg-[#13161F] transition-colors rounded-xl">
                    <td className="py-5 px-4 font-semibold text-[#5A55D2]">#{row.id}</td>
                    <td className="py-5 px-4 font-semibold text-gray-200 max-w-[200px] truncate">{row.title}</td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${priorityColor(row.priority)}`}></span>
                        <span className="text-xs font-bold text-gray-300 uppercase">{row.priority || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="py-5 px-4 font-semibold text-gray-300">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${statusDot(row.status)}`}></span>
                        {row.status}
                      </div>
                    </td>
                    <td className="py-5 px-4 font-medium text-gray-500 text-right tracking-wider">
                      {row.createdDate?.substring(0, 10) || '—'}
                    </td>
                    <td className="py-5 px-4 text-center">
                      {row.status === 'DONE' ? (
                        <button 
                           onClick={() => deleteTicket(row.id)}
                           className="text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 p-2 rounded-lg transition-colors border border-red-500/20"
                           title="Delete Ticket"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                        </button>
                      ) : (
                        <button 
                           disabled
                           className="text-gray-600 bg-gray-800/50 p-2 rounded-lg border border-gray-700/50 cursor-not-allowed"
                           title="Locked until DONE"
                        >
                           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-center mt-2">
            <p className="text-xs font-semibold tracking-wide text-gray-500 bg-[#0B0E14] inline-block px-4 py-1 rounded-full">
              Priority classification handled automatically by the AI model.
            </p>
          </div>
        </div>

      </div>
    </Layout>
  );
}

