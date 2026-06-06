"use client";

import React from 'react';

export default function Sidebar({ activeTab, setActiveTab, role, onLogout }) {
  const menuItems = [
    { id: 'factory', name: 'Factory View', icon: 'factory' },
    { id: 'assets', name: 'Asset Management', icon: 'inventory_2' },
    { id: 'maintenance', name: 'Maintenance', icon: 'build' },
    { id: 'analytics', name: 'Analytics', icon: 'analytics' }
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-sidebar-width bg-surface-container-low dark:bg-surface-container-lowest flex flex-col border-r border-outline-variant/10 z-[60] py-6">
      <div className="px-margin-desktop mb-8">
        <div className="font-headline-md text-headline-md font-black text-primary tracking-tight">StarGlobal Ops</div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="font-label-caps text-label-caps text-on-surface-variant opacity-70">Mission Control</span>
          <span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded-full font-mono font-bold uppercase">{role}</span>
        </div>
      </div>
      
      <nav className="flex-1 flex flex-col gap-1 px-4">
        {menuItems.map((item) => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ease-in-out font-label-caps text-label-caps cursor-pointer ${
              activeTab === item.id 
                ? 'text-primary bg-surface-variant/20 border-r-2 border-primary' 
                : 'text-on-surface-variant hover:bg-surface-variant/10 hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto px-4 border-t border-outline-variant/10 pt-4 flex flex-col gap-1">
        <a className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-variant/10 hover:text-on-surface rounded-lg transition-all duration-200 font-label-caps text-label-caps" href="#">
          <span className="material-symbols-outlined">help_center</span>
          <span>Support</span>
        </a>
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 text-on-surface-variant hover:bg-surface-variant/10 hover:text-on-surface rounded-lg transition-all duration-200 font-label-caps text-label-caps w-full text-left cursor-pointer"
        >
          <span className="material-symbols-outlined">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
