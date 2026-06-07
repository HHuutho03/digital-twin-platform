"use client";

import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import dynamic from 'next/dynamic';

const ThreeScene = dynamic(() => import('../components/ThreeScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 text-teal-400 font-bold font-mono animate-pulse">
      📡 LOADING 3D TWIN WORKSPACE...
    </div>
  )
});

const PanoramaViewer = dynamic(() => import('../components/PanoramaViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-950 text-teal-400 font-bold font-mono animate-pulse">
      👁️ LOADING PANORAMA VIEWER...
    </div>
  )
});

import TicketManager from '../components/TicketManager';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import KpiBar from '../components/KpiBar';
import LiveTelemetry from '../components/LiveTelemetry';
import MachineStatus from '../components/MachineStatus';
import AnalyticsPanel from '../components/AnalyticsPanel';
import Login from '../components/Login';

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function Dashboard() {
  const [user, setUser] = useState(null); // Auth State: null or user object
  const [activeTab, setActiveTab] = useState('factory'); // 'factory', 'assets', 'maintenance', 'analytics'
  const [assets, setAssets] = useState([
    { id: 1, name: 'Máy Phay CNC Haas VF-2', type: 'CNC', status: 'RUNNING', telemetry: { temperature: 184.2, vibration: 1.2, speed: 2200 } },
    { id: 2, name: 'Cánh tay Robot Fanuc M-20iB', type: 'ROBOT_ARM', status: 'RUNNING', telemetry: { temperature: 59.6, vibration: 2.5, speed: 75 } },
    { id: 3, name: 'Băng chuyền Đóng gói Conveyor X1', type: 'CONVEYOR', status: 'RUNNING', telemetry: { speed: 1.8, energy: 1.2 } }
  ]);
  const [selectedAssetId, setSelectedAssetId] = useState(1);
  const [viewMode, setViewMode] = useState('3d'); // '3d' or '360'
  const [alertsCount, setAlertsCount] = useState(0);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected] = useState(false);

  // Sparkline history simulation data
  const [historyData, setHistoryData] = useState({
    1: [184.2, 184.3, 184.1, 184.4, 184.2, 184.5],
    2: [12.5, 12.6, 12.4, 12.8, 12.5, 12.9],
    3: [1.8, 1.8, 1.8, 1.8, 1.8, 1.8]
  });

  const socketRef = useRef(null);

  // Load assets from backend
  const loadAssets = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${BACKEND_URL}/api/workshops/1/assets`, { headers });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setAssets(json.data);
        }
      }
    } catch (err) {
      console.warn('Backend offline, using mock asset data.');
    }
  };

  // Load active alerts
  const loadAlerts = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`${BACKEND_URL}/api/alerts`, { headers });
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          const active = json.data.filter(a => a.status === 'ACTIVE');
          setActiveAlerts(active);
          setAlertsCount(active.length);
        }
      }
    } catch (err) {
      setAlertsCount(1); // default mock alert count
    }
  };

  useEffect(() => {
    // Only connect socket if user is logged in
    if (!user) return;

    loadAssets();
    loadAlerts();

    // Setup Socket.io connection
    const socket = io(BACKEND_URL, { autoConnect: false });
    socketRef.current = socket;

    socket.connect();

    socket.on('connect', () => {
      setConnected(true);
      console.log('✅ WebSockets connected.');
      socket.emit('join_workshop', 1);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('telemetry_update', (update) => {
      const { asset_id, data } = update;
      
      setAssets((prevAssets) =>
        prevAssets.map((asset) => {
          if (asset.id === asset_id) {
            return { ...asset, telemetry: { ...asset.telemetry, ...data } };
          }
          return asset;
        })
      );

      // Add to sparkline history
      setHistoryData((prev) => {
        const currentHist = prev[asset_id] ? [...prev[asset_id]] : [];
        const value = data.temperature || data.vibration || data.speed || 0;
        currentHist.push(value);
        if (currentHist.length > 8) currentHist.shift();
        return { ...prev, [asset_id]: currentHist };
      });
    });

    socket.on('new_alert', (alert) => {
      const toast = {
        id: Date.now(),
        message: `⚠️ CẢNH BÁO: Thiết bị [${alert.asset_id}] vượt ngưỡng ${alert.attribute}: ${alert.actual_value}`
      };
      setNotifications(prev => [toast, ...prev]);
      setTimeout(() => {
        setNotifications(prev => prev.filter(t => t.id !== toast.id));
      }, 6000);

      loadAssets();
      loadAlerts();
    });

    // Simulated local sensor micro-interactions if backend offline
    const timer = setInterval(() => {
      if (!socket.connected) {
        setAssets((prev) =>
          prev.map((asset) => {
            if (asset.id === 1) {
              const baseTemp = 184.2;
              const rand = parseFloat((Math.random() * 0.4).toFixed(1));
              const newTemp = parseFloat((baseTemp + rand).toFixed(1));
              
              setHistoryData((h) => {
                const list = [...h[1]];
                list.push(newTemp);
                if (list.length > 8) list.shift();
                return { ...h, 1: list };
              });

              return {
                ...asset,
                telemetry: { ...asset.telemetry, temperature: newTemp }
              };
            }
            return asset;
          })
        );
      }
    }, 2500);

    return () => {
      clearInterval(timer);
      socket.disconnect();
    };
  }, [user]);

  const emergencyStop = () => {
    // Check role authority
    if (user.role !== 'ADMIN' && user.role !== 'OPERATOR') {
      alert('🔒 Bạn không có quyền kích hoạt lệnh Dừng Khẩn Cấp! Vui lòng liên hệ Admin hoặc Operator.');
      return;
    }
    alert('🛑 DỪNG KHẨN CẤP: Đã gửi lệnh ngắt nguồn toàn bộ máy móc trong phân xưởng!');
    setAssets(prev => prev.map(a => ({ ...a, status: 'STOPPED' })));
  };

  const exportReport = () => {
    alert('📊 Đang khởi tạo và tải xuống báo cáo hiệu suất OEE & Năng lượng (CSV)...');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setActiveTab('factory');
    if (socketRef.current) socketRef.current.disconnect();
  };

  // If user is not logged in, render the login view
  if (!user) {
    return (
      <Login 
        backendUrl={BACKEND_URL} 
        onLoginSuccess={(userData) => setUser(userData)} 
      />
    );
  }

  return (
    <div className="min-h-screen text-on-background bg-background-deep font-body-md relative flex">

      {/* Floating Alerts Notifications Toast Layer */}
      {notifications.length > 0 && (
        <div className="fixed top-20 right-6 z-[100] flex flex-col gap-2 max-w-sm">
          {notifications.map((note) => (
            <div key={note.id} className="p-4 rounded-xl border border-error bg-error-container text-on-error-container text-xs font-bold shadow-2xl flex items-center gap-3 animate-pulse">
              <span className="material-symbols-outlined text-error">warning</span>
              <div>{note.message}</div>
            </div>
          ))}
        </div>
      )}

      {/* 1. Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        role={user.role} 
        onLogout={handleLogout} 
      />

      {/* 2. Main Workspace */}
      <main className="ml-sidebar-width flex-grow min-h-screen flex flex-col relative">
        
        {/* Top Header Navigation Bar */}
        <Header 
          activeTab={activeTab} 
          connected={connected} 
          onEmergencyStop={emergencyStop} 
          user={user}
        />

        {/* 3. Dynamic Tab Content Render */}
        <div className="flex-grow w-full relative mt-16 overflow-hidden">
          
          {activeTab === 'factory' && (
            <div className="w-full h-full relative">
              
              {/* 3D Visualizer Canvas (Background viewport) */}
              <div className="viewport-container-fixed">
                {viewMode === '3d' ? (
                  <ThreeScene 
                    assets={assets} 
                    selectedAssetId={selectedAssetId} 
                    onSelectAsset={setSelectedAssetId} 
                  />
                ) : (
                  <PanoramaViewer 
                    assets={assets} 
                    selectedAssetId={selectedAssetId} 
                    onSelectAsset={setSelectedAssetId} 
                  />
                )}
                {/* Tech grid overlay */}
                <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'linear-gradient(#adc6ff 1px, transparent 1px), linear-gradient(90deg, #adc6ff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
              </div>

              {/* Left Panel: Live Telemetry Overlay */}
              <LiveTelemetry 
                assets={assets} 
                selectedAssetId={selectedAssetId} 
                onSelectAsset={setSelectedAssetId} 
                historyData={historyData}
              />

              {/* Right Panel: Machine Status Overlay */}
              <MachineStatus 
                assets={assets} 
                selectedAssetId={selectedAssetId} 
                onSelectAsset={setSelectedAssetId}
              />

              {/* Floating 3D Viewport Controls */}
              <div className="absolute bottom-32 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
                <button 
                  onClick={() => setViewMode('360')}
                  title="Góc nhìn 360 Panorama"
                  className={`glass-panel w-12 h-12 flex items-center justify-center hover:bg-primary/20 hover:scale-110 transition-all rounded-xl cursor-pointer ${
                    viewMode === '360' ? 'bg-primary/20 text-primary border-primary/50' : 'text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">videocam</span>
                </button>
                <button 
                  onClick={() => setViewMode('3d')}
                  title="Góc nhìn 3D Orthographic"
                  className={`glass-panel w-12 h-12 flex items-center justify-center hover:bg-primary/20 hover:scale-110 transition-all rounded-xl cursor-pointer ${
                    viewMode === '3d' ? 'bg-primary/20 text-primary border-primary/50' : 'text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">3d_rotation</span>
                </button>
                <button 
                  onClick={() => alert('🔍 Phóng to/Thu nhỏ: Vui lòng sử dụng con lăn chuột trực tiếp trên mô hình.')}
                  className="glass-panel w-12 h-12 flex items-center justify-center hover:bg-primary/20 hover:scale-110 transition-all text-primary rounded-xl cursor-pointer"
                >
                  <span className="material-symbols-outlined">zoom_in</span>
                </button>
                <button 
                  onClick={() => alert('🗺️ Cấu hình Layer: Bật/Tắt các lưới tọa độ cảm biến.')}
                  className="glass-panel w-12 h-12 flex items-center justify-center hover:bg-primary/20 hover:scale-110 transition-all text-primary rounded-xl cursor-pointer"
                >
                  <span className="material-symbols-outlined">layers</span>
                </button>
              </div>

              {/* Bottom KPI Bar Overlay */}
              <KpiBar 
                alertsCount={alertsCount} 
                onExportReport={exportReport} 
              />

            </div>
          )}

          {/* Asset Management tab */}
          {activeTab === 'assets' && (
            <div className="w-full h-[calc(100vh-4rem)] overflow-y-auto p-margin-desktop bg-background-deep space-y-6">
              <div className="glass-panel p-6 rounded-2xl">
                <h3 className="font-headline-sm text-headline-sm font-bold text-primary mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined">inventory_2</span> Danh mục Máy móc & Thiết bị
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant/20 text-slate-400 text-xs uppercase font-label-caps">
                        <th className="py-3 px-4">Mã máy</th>
                        <th className="py-3 px-4">Tên máy móc</th>
                        <th className="py-3 px-4">Phân loại</th>
                        <th className="py-3 px-4">Tọa độ 3D</th>
                        <th className="py-3 px-4">Trạng thái</th>
                        <th className="py-3 px-4">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant/10 text-sm">
                      {assets.map((asset) => (
                        <tr key={asset.id} className="hover:bg-slate-900/40 transition-colors">
                          <td className="py-4 px-4 font-mono text-teal-400">#00{asset.id}</td>
                          <td className="py-4 px-4 font-bold text-slate-200">{asset.name}</td>
                          <td className="py-4 px-4 text-slate-300">{asset.type}</td>
                          <td className="py-4 px-4 font-mono text-slate-400">{asset.position_3d || '0, 0, 0'}</td>
                          <td className="py-4 px-4">
                            <span className={`status-badge ${
                              asset.status === 'RUNNING' ? 'status-running' : 
                              asset.status === 'ERROR' ? 'status-error' : 'status-maintenance'
                            }`}>
                              {asset.status}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <button 
                              onClick={() => { setSelectedAssetId(asset.id); setActiveTab('factory'); }}
                              className="text-xs text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-all cursor-pointer font-bold"
                            >
                              Xem vị trí 3D
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Maintenance / incidents tab */}
          {activeTab === 'maintenance' && (
            <div className="w-full h-[calc(100vh-4rem)] overflow-y-auto p-margin-desktop bg-background-deep">
              <div className="glass-panel p-6 rounded-2xl max-w-4xl mx-auto h-[90%] flex flex-col">
                <TicketManager 
                  backendUrl={BACKEND_URL} 
                  onTicketUpdated={async () => {
                    await loadAssets();
                    await loadAlerts();
                  }} 
                />
              </div>
            </div>
          )}

          {/* Analytics tab */}
          {activeTab === 'analytics' && (
            <AnalyticsPanel alertsCount={alertsCount} />
          )}

        </div>

      </main>

      {/* Global Edge/Vignette Styling Overlay */}
      <div className="fixed inset-0 pointer-events-none border-[12px] border-primary/5 z-[100]"></div>
    </div>
  );
}
