"use client";

import React, { useState } from 'react';
import { Cpu, ShieldAlert, Key, Mail, User, Shield, ArrowRight } from 'lucide-react';

export default function Login({ backendUrl, onLoginSuccess }) {
  const [activeForm, setActiveForm] = useState('login'); // 'login' or 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('VIEWER');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // List of pre-filled testing accounts
  const demoAccounts = [
    { username: 'admin', label: 'Admin (Toàn quyền)', role: 'ADMIN' },
    { username: 'tech_nam', label: 'Technician (Bảo trì)', role: 'TECHNICIAN' },
    { username: 'operator_vy', label: 'Operator (Vận hành)', role: 'OPERATOR' },
    { username: 'viewer_guest', label: 'Viewer (Tham quan)', role: 'VIEWER' }
  ];

  const handleDemoLogin = (demoUser) => {
    setUsername(demoUser);
    setPassword('admin123');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${backendUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        localStorage.setItem('token', json.data.token);
        onLoginSuccess(json.data.user);
      } else {
        setError(json.error || 'Đăng nhập thất bại, vui lòng thử lại!');
      }
    } catch (err) {
      setError('Không thể kết nối đến máy chủ backend. Đang sử dụng tài khoản offline...');
      // Local dev fallback if backend is offline
      const demoRole = username === 'admin' ? 'ADMIN' : 
                       username === 'tech_nam' ? 'TECHNICIAN' : 
                       username === 'operator_vy' ? 'OPERATOR' : 'VIEWER';
      onLoginSuccess({
        id: 999,
        username: username || 'offline_user',
        email: `${username || 'offline'}@starglobal3d.com`,
        role: demoRole,
        workshop_id: 1
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${backendUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password, role })
      });

      const json = await res.json();
      if (res.ok && json.success) {
        alert('Đăng ký tài khoản thành công! Hãy đăng nhập bằng tài khoản vừa tạo.');
        setActiveForm('login');
        setPassword('');
        setError('');
      } else {
        setError(json.error || 'Đăng ký thất bại!');
      }
    } catch (err) {
      setError('Đăng ký offline không khả dụng. Vui lòng kết nối database Docker.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background-deep relative px-4">
      {/* Tech grid background */}
      <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: 'linear-gradient(#adc6ff 1px, transparent 1px), linear-gradient(90deg, #adc6ff 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-lg glass-panel p-8 rounded-2xl border border-outline-variant/10 shadow-2xl relative z-10 flex flex-col gap-6">
        
        {/* Header Logo */}
        <div className="text-center">
          <div className="inline-flex bg-primary/10 p-3.5 rounded-2xl border border-primary/20 mb-3">
            <Cpu className="w-8 h-8 text-primary animate-pulse" />
          </div>
          <h2 className="font-headline-md text-headline-md font-black text-on-surface font-outfit">StarGlobal Operations</h2>
          <p className="text-on-surface-variant font-label-caps text-label-caps text-xs opacity-75 mt-1">Nền tảng Quản trị Digital Twin Nhà máy</p>
        </div>

        {/* Form selection Tab buttons */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5 text-[11px] font-bold">
          <button 
            onClick={() => { setActiveForm('login'); setError(''); }}
            className={`flex-1 py-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
              activeForm === 'login' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ĐĂNG NHẬP
          </button>
          <button 
            onClick={() => { setActiveForm('register'); setError(''); }}
            className={`flex-1 py-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
              activeForm === 'register' ? 'bg-primary text-on-primary' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ĐĂNG KÝ MỚI
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl border border-error bg-error-container text-on-error-container text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-error shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. Login Form */}
        {activeForm === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Tên tài khoản</label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 absolute left-3 text-slate-500" />
                <input 
                  required
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Mật khẩu</label>
              <div className="relative flex items-center">
                <Key className="w-4 h-4 absolute left-3 text-slate-500" />
                <input 
                  required
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-on-primary-fixed py-3 font-label-caps text-label-caps font-bold transition-all hover:scale-[1.01] active:scale-95 shadow-lg shadow-primary/20 rounded-xl cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              {loading ? 'Đang xác thực...' : 'ĐĂNG NHẬP HỆ THỐNG'} <ArrowRight className="w-4 h-4" />
            </button>

            {/* Quick login helper cards */}
            <div className="pt-4 border-t border-white/5 space-y-2">
              <span className="text-[10px] font-bold text-slate-500 font-label-caps uppercase tracking-wider block">Đăng nhập nhanh để kiểm thử phân quyền:</span>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    onClick={() => handleDemoLogin(acc.username)}
                    className="p-2 bg-slate-900 hover:bg-slate-850 border border-white/5 text-slate-300 font-medium rounded-lg text-left transition-colors cursor-pointer hover:border-primary/25"
                  >
                    {acc.label}
                    <span className="block opacity-65 font-mono text-[9px] mt-0.5">user: {acc.username} / pw: admin123</span>
                  </button>
                ))}
              </div>
            </div>
          </form>
        ) : (
          /* 2. Register Form */
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Tên đăng nhập</label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 absolute left-3 text-slate-500" />
                <input 
                  required
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập username..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Địa chỉ Email</label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 absolute left-3 text-slate-500" />
                <input 
                  required
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@starglobal3d.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Mật khẩu</label>
                <div className="relative flex items-center">
                  <Key className="w-4 h-4 absolute left-3 text-slate-500" />
                  <input 
                    required
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 font-label-caps uppercase">Vai trò (Role)</label>
                <div className="relative flex items-center">
                  <Shield className="w-4 h-4 absolute left-3 text-slate-500" />
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  >
                    <option value="ADMIN">Admin (Quản lý)</option>
                    <option value="TECHNICIAN">Technician (Kỹ thuật)</option>
                    <option value="OPERATOR">Operator (Vận hành)</option>
                    <option value="VIEWER">Viewer (Đối tác)</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-on-primary-fixed py-3 font-label-caps text-label-caps font-bold transition-all hover:scale-[1.01] active:scale-95 shadow-lg shadow-primary/20 rounded-xl cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              {loading ? 'Đang đăng ký...' : 'TẠO TÀI KHOẢN MỚI'} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
