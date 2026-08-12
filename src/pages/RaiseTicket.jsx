import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Search, Send, Lightbulb, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

export default function RaiseTicket() {
  const [showModal, setShowModal] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [ticketData, setTicketData] = useState({ title: '', description: '' });
  const [aiResult, setAiResult] = useState({ priority: 'LOW' });
  const [messageCount, setMessageCount] = useState(() => {
    return parseInt(localStorage.getItem('ticketCount') || '0');
  });
  const navigate = useNavigate();

  const handleDispatch = async (e) => {
    e.preventDefault();
    
    if (messageCount >= 5) {
      alert("Spam Protection: You have already submitted 5 tickets.");
      return;
    }

    try {
      // POST to Spring Boot Backend
      const res = await axios.post('http://localhost:8080/api/tickets', {
        title: ticketData.title,
        description: ticketData.description
        // issueCategory is auto-classified by Weka ML backend
      });
      
      // Check for duplicate detection by Weka/backend
      if (res.data && res.data.status === 'DUPLICATE') {
        setIsDuplicate(true);
      } else {
        setIsDuplicate(false);
      }

      // Update result from Weka Backend ML
      if (res.data && res.data.priority) {
        setAiResult({ priority: res.data.priority });
      }

      const newCount = messageCount + 1;
      setMessageCount(newCount);
      localStorage.setItem('ticketCount', newCount.toString());
      
      setShowModal(true);
    } catch (err) {
      console.error(err);
      alert("Backend connection failed. Simulated ticket sent.");
      setIsDuplicate(false);
      setShowModal(true);
    }
  };

  return (
    <Layout>
      <div className="w-full relative">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">Create Request</h1>
          <p className="text-sm font-medium text-gray-400">Our Weka AI model will automatically analyze and prioritize this request.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Form */}
          <div className="lg:col-span-7 bg-[#13161F] rounded-[32px] p-8 border border-[#1E212B] shadow-2xl">
            <form onSubmit={handleDispatch} className="space-y-6">
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Issue Summary</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-500" />
                  </div>
                  <input 
                    type="text"
                    value={ticketData.title}
                    onChange={(e) => setTicketData({...ticketData, title: e.target.value})}
                    placeholder="e.g., WiFi connection timeout"
                    className="w-full bg-[#0A0C11] border border-[#2D313F] focus:border-[#5A55D2] rounded-xl pl-12 pr-4 py-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all shadow-[0_0_15px_rgba(90,85,210,0.1)] focus:shadow-[0_0_15px_rgba(90,85,210,0.3)]"
                  />
                </div>
              </div>

              {/* Category is auto-detected by the Weka ML model from the description */}

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 tracking-widest mb-1 block uppercase">Full Description</label>
                <textarea 
                  rows={5}
                  value={ticketData.description}
                  onChange={(e) => setTicketData({...ticketData, description: e.target.value})}
                  placeholder="The more detail you provide, the better the AI can prioritize..."
                  className="w-full bg-[#0A0C11] border border-[#2D313F] focus:border-[#5A55D2] rounded-xl px-4 py-4 text-sm text-gray-200 placeholder-gray-600 outline-none transition-all resize-none"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="w-full bg-[#5A55D2] hover:bg-[#4b45cf] text-white font-bold text-sm tracking-widest uppercase py-4 mt-4 rounded-full flex items-center justify-center gap-3 transition-all shadow-[0_4px_20px_rgba(90,85,210,0.4)]"
              >
                <Send size={18} />
                Dispatch Ticket
              </button>
            </form>
          </div>

          {/* Right Area - Live Suggestions */}
          <div className="lg:col-span-5 hidden lg:flex flex-col gap-4">
            <div className="flex items-center gap-2 text-[#5A55D2] font-extrabold text-[10px] tracking-widest uppercase mb-2">
              <Lightbulb size={16} className="text-yellow-400" />
              Live Suggestions
            </div>
            <div className="border border-dashed border-[#2D313F] rounded-3xl h-32 flex items-center justify-center p-6 bg-[#0B0E14] opacity-50">
              <span className="text-xs font-bold text-gray-500 tracking-widest uppercase text-center">Type subject to scan knowledge base</span>
            </div>
          </div>
        </div>

      </div>

      {/* Success / Duplicate Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md bg-black/40 p-4 transition-all">
          <div className={`bg-[#13161F] border rounded-[32px] p-10 max-w-sm w-full flex flex-col items-center text-center shadow-[0_0_50px_rgba(0,0,0,0.5)] ${
            isDuplicate ? 'border-orange-500/50' : 'border-[#1E212B]'
          }`}>
            <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center mb-6 ${
              isDuplicate ? 'border-orange-500' : 'border-green-500'
            }`}>
              {isDuplicate 
                ? <span className="text-orange-500 text-3xl font-black">!</span>
                : <CheckCircle2 className="text-green-500" size={32} />}
            </div>
            
            {isDuplicate ? (
              <>
                <h2 className="text-2xl font-extrabold text-orange-400 mb-2">Duplicate Detected!</h2>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                  This issue has already been submitted.
                </p>
                <p className="text-xs text-gray-500 mb-8">
                  Our system found an identical ticket. Your request has still been logged and linked to the original for tracking.
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-extrabold text-white mb-2">Ticket Submitted!</h2>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">
                  AI Priority Level: <span className="text-[#5A55D2] font-black">{aiResult.priority}</span>
                </p>
              </>
            )}
            
            <button 
              onClick={() => navigate('/dashboard')}
              className={`w-full text-white font-bold text-xs tracking-widest uppercase py-4 rounded-full flex items-center justify-center gap-2 transition-all ${
                isDuplicate 
                  ? 'bg-orange-500 hover:bg-orange-400 shadow-[0_4px_20px_rgba(249,115,22,0.4)]'
                  : 'bg-[#5A55D2] hover:bg-[#4b45cf] shadow-[0_4px_20px_rgba(90,85,210,0.4)]'
              }`}
            >
              Go to Dashboard →
            </button>
            <button 
              onClick={() => { setShowModal(false); setIsDuplicate(false); }}
              className="w-full mt-4 bg-transparent border border-[#2D313F] text-gray-400 hover:text-white hover:border-gray-500 font-bold text-[10px] tracking-widest uppercase py-3 rounded-full transition-colors"
            >
              Submit Another
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}