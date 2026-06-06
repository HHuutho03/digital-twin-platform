"use client";

import React from 'react';

export default function AnalyticsPanel({ alertsCount }) {
  return (
    <div className="w-full h-[calc(100vh-4rem)] overflow-y-auto p-margin-desktop bg-background-deep space-y-6">
      
      {/* Summary cards row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-label-caps text-slate-400 uppercase">Tổng điện năng</span>
            <h4 className="text-3xl font-black text-primary font-outfit mt-1">1.2 MW</h4>
          </div>
          <span className="material-symbols-outlined text-primary bg-primary/10 p-3 rounded-xl" style={{ fontSize: '32px' }}>bolt</span>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-label-caps text-slate-400 uppercase">Số giờ dừng máy</span>
            <h4 className="text-3xl font-black text-alert-amber font-outfit mt-1">4.5h</h4>
          </div>
          <span className="material-symbols-outlined text-alert-amber bg-alert-amber/10 p-3 rounded-xl" style={{ fontSize: '32px' }}>history</span>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between">
          <div>
            <span className="text-[10px] font-label-caps text-slate-400 uppercase">Tần suất cảnh báo</span>
            <h4 className="text-3xl font-black text-error font-outfit mt-1">{alertsCount} lần / ngày</h4>
          </div>
          <span className="material-symbols-outlined text-error bg-error/10 p-3 rounded-xl" style={{ fontSize: '32px' }}>warning</span>
        </div>
      </div>

      {/* Main analytics panels */}
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="font-headline-sm text-headline-sm font-bold text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined">query_stats</span> Đồ thị Lịch sử Phân tích IoT (Vibration & Temp)
        </h3>
        <div className="h-64 flex items-end justify-between gap-6 border-b border-l border-outline-variant/20 p-4 bg-slate-950/20 rounded-xl">
          {/* Procedural chart bars */}
          {[60, 75, 45, 90, 80, 95, 110, 130, 125, 140, 160, 184].map((hVal, idx) => {
            const percentHeight = Math.min(100, (hVal / 200) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                <div 
                  style={{ height: `${percentHeight}%` }} 
                  className="w-full bg-primary/30 group-hover:bg-primary/70 transition-all rounded-t-sm chart-pulse"
                />
                <span className="font-mono text-[9px] text-slate-500">{idx + 1}h</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span>Trục X: Khung thời gian hoạt động (12 giờ gần nhất)</span>
          <span>Trục Y: Mức độ tải / Nhiệt độ (°C)</span>
        </div>
      </div>
    </div>
  );
}
