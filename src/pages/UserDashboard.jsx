import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const userEmail = localStorage.getItem('userEmail') || 'user@gmail.com';

  useEffect(() => {
    fetchUserTickets();
  }, []);

  const fetchUserTickets = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/tickets?email=${userEmail}`);
      setTickets(res.data || []);
    } catch (err) {
      console.error("Error fetching user data:", err);
    }
  };

  // Filter counts based on real database status
  const raisedCount = tickets.length;
  const inProgressCount = tickets.filter(t => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter(t => t.status === 'RESOLVED').length;

  return (
    <div style={userStyles.container}>
      <aside style={userStyles.sidebar}>
        <h2 style={{ color: '#3B82F6' }}>SMART DESK</h2>
        <nav style={userStyles.nav}>
          <p style={userStyles.active}>🏠 Dashboard</p>
          <p style={{ cursor: 'pointer' }} onClick={() => navigate('/raise-ticket')}>➕ Raise Ticket</p>
          <p style={{ cursor: 'pointer' }} onClick={() => navigate('/history')}>📜 My History</p>
          <p style={{ cursor: 'pointer' }}>👤 Profile</p>
        </nav>
      </aside>
      <main style={userStyles.main}>
        <h1>Welcome back, Tarun!</h1>
        <div style={userStyles.stats}>
          <div style={{ ...userStyles.box, borderLeft: '5px solid #EF4444' }}><h3>{raisedCount}</h3><p>RAISED</p></div>
          <div style={{ ...userStyles.box, borderLeft: '5px solid #F59E0B' }}><h3>{inProgressCount}</h3><p>IN PROGRESS</p></div>
          <div style={{ ...userStyles.box, borderLeft: '5px solid #10B981' }}><h3>{resolvedCount}</h3><p>RESOLVED</p></div>
        </div>
        <section style={userStyles.recent}>
          <h3>YOUR RECENT TICKETS</h3>
          {tickets.slice(0, 3).map(ticket => (
            <p key={ticket.id} style={{ borderBottom: '1px solid #334155', padding: '10px 0' }}>
              {ticket.title} — <span style={{ color: '#94A3B8', fontSize: '12px' }}>{ticket.status}</span>
            </p>
          ))}
          {tickets.length === 0 && <p style={{ color: '#64748B' }}>No recent activity found.</p>}
        </section>
      </main>
    </div>
  );
}

const userStyles = {
  container: { display: 'flex', minHeight: '100vh', backgroundColor: '#0B0F19', color: 'white' },
  sidebar: { width: '250px', backgroundColor: '#1E293B', padding: '30px', borderRight: '1px solid #334155' },
  nav: { display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '40px' },
  active: { backgroundColor: '#3B82F6', padding: '10px', borderRadius: '8px' },
  main: { flex: 1, padding: '50px' },
  stats: { display: 'flex', gap: '20px', marginBottom: '40px' },
  box: { backgroundColor: '#1E293B', padding: '20px', borderRadius: '12px', flex: 1 },
  recent: { backgroundColor: '#1E293B', padding: '30px', borderRadius: '12px' }
};