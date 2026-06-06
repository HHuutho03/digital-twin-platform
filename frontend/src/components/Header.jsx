"use client";

import React from 'react';

export default function Header({ activeTab, connected, onEmergencyStop, user }) {
  const getTitle = () => {
    switch (activeTab) {
      case 'factory': return 'Giám sát Kỹ thuật số';
      case 'assets': return 'Quản lý Máy móc & Thiết bị';
      case 'maintenance': return 'Lịch trình & Phiếu Sự Cố';
      case 'analytics': return 'Phân Tích & Báo Cáo';
      default: return 'StarGlobal Ops';
    }
  };

  return (
    <header className="fixed top-0 right-0 w-[calc(100%-theme(spacing.sidebar-width))] z-50 backdrop-blur-xl bg-surface-glass border-b border-outline-variant/10 flex justify-between items-center px-margin-desktop h-16">
      <div className="flex items-center gap-4">
        <h1 className="font-headline-sm text-headline-sm font-black text-on-surface dark:text-on-surface">{getTitle()}</h1>
        <div className="h-4 w-px bg-outline-variant/30"></div>
        <span className="text-on-surface-variant font-label-caps text-label-caps">Hệ thống Nhà máy Thông minh</span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-on-surface-variant">
          {/* WebSockets connection status */}
          <span 
            className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-success-green status-pulse' : 'bg-error'}`} 
            title={connected ? 'WebSockets Live connected' : 'Offline Mode (Local Mock values)'} 
          />
          <button className="material-symbols-outlined hover:text-primary transition-colors scale-95 active:scale-90 cursor-pointer">notifications</button>
          <button className="material-symbols-outlined hover:text-primary transition-colors scale-95 active:scale-90 cursor-pointer">history</button>
          <div className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer">
            <span className="material-symbols-outlined scale-95 active:scale-90">account_circle</span>
            <span className="text-xs font-mono font-bold text-slate-300">{user?.username || 'Guest'}</span>
          </div>
        </div>
        
        <button 
          onClick={onEmergencyStop}
          className="bg-error-container text-on-error-container hover:bg-error-container/85 px-6 py-2 font-label-caps text-label-caps font-bold transition-all active:scale-95 cursor-pointer rounded-lg border border-red-500/20"
        >
          Dừng Khẩn Cấp
        </button>
      </div>
    </header>
  );
}
