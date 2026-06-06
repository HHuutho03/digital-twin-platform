"use client";

import React from 'react';

export default function KpiBar({ alertsCount, onExportReport }) {
  return (
    <div className="absolute bottom-6 left-6 right-6 h-20 glass-panel px-8 flex items-center justify-between z-30 rounded-2xl">
      <div className="flex items-center gap-12">
        {/* OEE Metric */}
        <div className="flex flex-col">
          <span className="text-[10px] font-label-caps text-on-surface-variant uppercase tracking-widest">Hiệu suất Thiết bị (OEE)</span>
          <div className="flex items-center gap-3">
            <span className="font-data-mono text-3xl font-bold text-success-green">87%</span>
            <div className="w-32 h-1 bg-surface-variant rounded-full overflow-hidden">
              <div className="bg-success-green h-full" style={{ width: '87%' }}></div>
            </div>
          </div>
        </div>

        <div className="h-10 w-px bg-outline-variant/20"></div>

        {/* Energy Metric */}
        <div className="flex flex-col">
          <span className="text-[10px] font-label-caps text-on-surface-variant uppercase tracking-widest">Năng lượng Tiêu thụ</span>
          <div className="flex items-center gap-2">
            <span className="font-data-mono text-3xl font-bold text-primary">1.2MW</span>
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '20px' }}>bolt</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        {/* Active Alerts Count */}
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-label-caps text-on-surface-variant uppercase tracking-widest">Cảnh báo Hoạt động</span>
          <div className="flex items-center gap-2">
            <span className="font-data-mono text-3xl font-bold text-error">{alertsCount}</span>
            <span className="text-error font-label-caps text-xs">Phát hiện</span>
          </div>
        </div>

        {/* Export Button */}
        <button 
          onClick={onExportReport}
          className="bg-primary text-on-primary-fixed hover:bg-primary/95 px-6 py-3 font-label-caps text-label-caps font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-primary/20 rounded-xl cursor-pointer"
        >
          XUẤT BÁO CÁO
        </button>
      </div>
    </div>
  );
}
