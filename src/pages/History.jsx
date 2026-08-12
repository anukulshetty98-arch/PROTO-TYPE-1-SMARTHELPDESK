import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function History() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/tickets');
      setTickets(res.data || []);
    } catch (err) {
      console.error(err);
      // Dummy visual fallback for testing if backend fails
      setTickets([
        { id: 1025, title: 'Server Rack Overheating', issueCategory: 'HARDWARE', status: 'OPEN', createdDate: '2026-03-27' },
        { id: 1024, title: 'Laptop screen flickering', issueCategory: 'HARDWARE', status: 'IN PROGRESS', createdDate: '2026-03-25' },
        { id: 1018, title: 'Software installation', issueCategory: 'SOFTWARE', status: 'RESOLVED', createdDate: '2026-03-22' },
        { id: 1005, title: 'WiFi Credentials', issueCategory: 'NETWORK', status: 'RESOLVED', createdDate: '2026-02-10' },
      ]);
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (filter === 'ALL') return true;
    if (filter === 'OPEN' && (t.status === 'Open' || t.status === 'OPEN' || t.status === 'IN PROGRESS')) return true;
    if (filter === 'RESOLVED' && (t.status === 'Resolved' || t.status === 'RESOLVED')) return true;
    return false;
  });

  return (
    <Layout>
      <div className="w-full">
        {/* Header & Filter */}
        <div className="flex flex-col md:flex-row md:items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">Ticket History</h1>
            <p className="text-sm font-medium text-gray-400">Review all your past and present support requests.</p>
          </div>
          <div className="mt-4 md:mt-0 flex p-1 bg-[#13161F] border border-[#2D313F] rounded-full">
            {['ALL', 'OPEN', 'RESOLVED'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`py-2 px-6 rounded-full text-xs font-bold tracking-widest uppercase transition-all ${
                  filter === f 
                    ? 'bg-[#5A55D2] text-white shadow-[0_0_10px_rgba(90,85,210,0.3)]' 
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Ticket List */}
        <div className="flex flex-col gap-4">
          {filteredTickets.map((ticket, i) => {
            const isResolved = ticket.status?.toUpperCase() === 'RESOLVED';
            const isInProgress = ticket.status?.toUpperCase() === 'IN PROGRESS';
            
            return (
              <div key={i} className="bg-[#11131A] border border-[#1E212B] p-6 rounded-3xl flex items-center justify-between shadow-xl hover:bg-[#13161F] transition-all">
                <div className="flex items-center gap-6">
                  {/* Icon Status */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${
                    isResolved ? 'bg-green-500/10 border-green-500/30 text-green-500' :
                    isInProgress ? 'bg-orange-500/10 border-orange-500/30 text-orange-500' :
                    'bg-yellow-500/10 border-yellow-500/30 text-yellow-500'
                  }`}>
                    {isResolved ? <CheckCircle2 size={24} /> : isInProgress ? <Clock size={24} /> : <AlertCircle size={24} />}
                  </div>
                  
                  {/* Details */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-200">{ticket.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-black tracking-widest text-[#5A55D2]">#{ticket.id}</span>
                      <span className="text-[10px] font-bold tracking-widest text-gray-500 uppercase">{ticket.issueCategory}</span>
                    </div>
                  </div>
                </div>

                {/* Right Side Date */}
                <div className="text-right">
                  <div className="text-xs font-bold text-gray-300 tracking-wider mb-1">{ticket.createdDate?.substring(0, 10)}</div>
                  <div className={`text-[10px] font-black tracking-widest uppercase flex items-center justify-end gap-1 ${
                    isResolved ? 'text-green-500' :
                    isInProgress ? 'text-orange-500' :
                    'text-yellow-500'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${isResolved ? 'bg-green-500' : isInProgress ? 'bg-orange-500' : 'bg-yellow-500'}`}></span>
                    {ticket.status}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
