"use client";

import React from 'react';

export default function MachineStatus({ assets, selectedAssetId, onSelectAsset }) {
  return (
    <div className="absolute right-6 top-6 w-80 glass-panel p-6 z-20 rounded-2xl">
      <div className="flex justify-between items-center border-b border-outline-variant/20 pb-2 mb-4">
        <span className="font-label-caps text-label-caps text-primary uppercase">Trạng thái Thiết bị</span>
      </div>
      
      <div className="space-y-3">
        {assets.map((asset) => {
          const statusColor = asset.status === 'RUNNING' ? 'bg-success-green' : (asset.status === 'ERROR' ? 'bg-error' : 'bg-alert-amber');
          const statusIcon = asset.status === 'ERROR' ? 'warning' : 'info';
          const iconColor = asset.status === 'ERROR' ? 'text-error' : 'text-primary';
          const borderHover = asset.status === 'ERROR' ? 'hover:border-error/30' : 'hover:border-primary/30';
          const isSelected = selectedAssetId === asset.id;

          return (
            <div 
              key={asset.id}
              onClick={() => onSelectAsset(asset.id)}
              className={`flex items-center justify-between p-3 bg-surface-variant/5 rounded-lg border border-outline-variant/10 ${borderHover} transition-all cursor-pointer ${
                isSelected ? 'border-primary/60 bg-surface-variant/20' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-2.5 h-2.5 rounded-full ${statusColor} ${asset.status === 'RUNNING' || asset.status === 'ERROR' ? 'status-pulse' : ''}`} />
                <span className="font-body-md text-body-md text-slate-200">{asset.name}</span>
              </div>
              <span className={`material-symbols-outlined ${iconColor}`} style={{ fontSize: '18px' }}>
                {statusIcon}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
