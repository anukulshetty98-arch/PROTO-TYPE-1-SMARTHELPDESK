import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  History,
  User,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Raise Ticket', path: '/raise-ticket', icon: Ticket },
    { name: 'My History', path: '/history', icon: History },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="w-64 bg-[#0B0E14] min-h-screen flex flex-col border-r border-[#1E212B]">
      {/* Logo */}
      <div className="flex items-center gap-3 p-6 pt-8 mb-4">
        <div className="bg-[#5A55D2] text-white p-2 rounded-xl flex items-center justify-center font-bold text-xl h-10 w-10">
          <ShieldCheck size={24} />
        </div>
        <span className="font-bold text-lg tracking-wide">SMART DESK</span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${isActive
                  ? 'bg-[#5A55D2] text-white'
                  : 'text-gray-400 hover:text-white hover:bg-[#13161F]'
                }`}
            >
              <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400'} />
              <span className="font-medium text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer log out */}
      <div className="p-6">
        <button className="flex items-center gap-3 text-red-500 hover:text-red-400 transition-colors px-2 font-medium text-sm">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
