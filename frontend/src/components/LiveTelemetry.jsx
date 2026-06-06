"use client";

import React from 'react';

export default function LiveTelemetry({ assets, selectedAssetId, onSelectAsset, historyData }) {
  return (
    <div className="absolute left-6 top-6 bottom-6 w-80 glass-panel p-6 flex flex-col gap-4 overflow-hidden z-20 rounded-2xl">
      <div className="flex justify-between items-center border-b border-outline-variant/20 pb-2">
        <span className="font-label-caps text-label-caps text-primary uppercase">Dữ liệu Cảm biến</span>
        <span className="material-symbols-outlined text-success-green animate-pulse" style={{ fontSize: '16px' }}>sensors</span>
      </div>
      
      <div className="flex-grow overflow-y-auto scrolling-telemetry pr-1 space-y-4">
        {assets.map((asset) => {
          const isSelected = selectedAssetId === asset.id;
          const value = asset.telemetry.temperature || asset.telemetry.vibration || asset.telemetry.speed || 0;
          const unit = asset.id === 1 ? '°C' : (asset.id === 2 ? 'mm/s' : 'm/s');
          const label = asset.id === 1 ? 'Nhiệt độ Lò 04' : (asset.id === 2 ? 'Độ rung Trục A2' : 'Tốc độ Băng tải');
          const borderCol = asset.status === 'ERROR' ? 'border-error' : (asset.status === 'MAINTENANCE' ? 'border-alert-amber' : 'border-primary');
          const textCol = asset.status === 'ERROR' ? 'text-error' : (asset.status === 'MAINTENANCE' ? 'text-alert-amber' : 'text-primary');

          return (
            <div 
              key={asset.id}
              onClick={() => onSelectAsset(asset.id)}
              className={`p-3 border-l-2 ${borderCol} bg-surface-variant/10 hover:bg-surface-variant/20 transition-all cursor-pointer rounded-r-lg ${
                isSelected ? 'bg-surface-variant/35 border-r border-y border-white/5 shadow-md shadow-primary/5' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-on-surface-variant text-[10px] uppercase font-label-caps">{label}</p>
                  <p className={`font-data-mono text-xl ${textCol}`}>
                    {value} <span className="text-xs font-normal opacity-70">{unit}</span>
                  </p>
                </div>
                <span className={`${
                  asset.status === 'RUNNING' ? 'text-success-green' : asset.status === 'ERROR' ? 'text-error' : 'text-alert-amber'
                } text-[10px] font-label-caps`}>
                  {asset.status === 'RUNNING' ? 'Ổn định' : asset.status === 'ERROR' ? 'Nguy hiểm' : 'Bảo trì'}
                </span>
              </div>

              {/* Sparkline column representations */}
              <div className="h-8 flex items-end gap-1 overflow-hidden">
                {(historyData[asset.id] || [value]).map((hVal, idx) => {
                  const maxVal = asset.id === 1 ? 200 : (asset.id === 2 ? 15 : 3);
                  const percentHeight = Math.min(100, Math.max(10, (hVal / maxVal) * 100));
                  return (
                    <div 
                      key={idx} 
                      style={{ height: `${percentHeight}%` }}
                      className={`w-2 rounded-t-sm transition-all duration-300 ${
                        asset.status === 'ERROR' ? 'bg-error/60' : asset.status === 'MAINTENANCE' ? 'bg-alert-amber/60' : 'bg-primary/50'
                      }`} 
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
