import React, { useState, useEffect } from 'react';
import {
  Shield, LogOut, ExternalLink, Wrench, Briefcase,
  GraduationCap, Cpu, RefreshCw
} from 'lucide-react';

const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || 'http://portfolio.localhost:8080';

export default function App() {
  const [auth, setAuth] = useState({ authenticated: false, username: null });
  const [loading, setLoading] = useState(true);
  const [loginState, setLoginState] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setAuth(json);
        if (json.authenticated) {
          fetchData();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/v1/public/content');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginState),
        credentials: 'include',
      });
      if (res.ok) {
        await checkAuth();
      } else {
        const json = await res.json();
        setLoginError(json.detail || 'Invalid login');
      }
    } catch (err) {
      setLoginError('Server error');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    setAuth({ authenticated: false, username: null });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#131313] flex items-center justify-center text-[#888888] font-mono">
        <RefreshCw className="w-4 h-4 animate-spin mr-2" /> [LOADING...]
      </div>
    );
  }

  // Login View
  if (!auth.authenticated) {
    return (
      <div className="min-h-screen bg-[#131313] flex items-center justify-center p-4 font-mono">
        <div className="w-full max-w-md bg-[#1A1A1A] border border-[#333333] rounded p-8">
          <div className="text-center mb-6">
            <div className="w-10 h-10 rounded bg-[#0e0e0e] border border-[#333333] text-[#6fdd78] flex items-center justify-center mx-auto mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-[#F9F9F9]">[ADMIN DASHBOARD]</h1>
            <p className="text-xs text-[#888888] mt-1">Sign in to manage portfolio content</p>
          </div>

          {loginError && (
            <div className="mb-4 p-2.5 rounded bg-[#F85149]/15 border border-[#F85149]/30 text-xs text-[#F85149] text-center">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#888888] mb-1">[USERNAME]</label>
              <input
                type="text"
                required
                value={loginState.username}
                onChange={(e) => setLoginState({ ...loginState, username: e.target.value })}
                className="w-full px-3 py-2.5 rounded bg-[#0e0e0e] border border-[#333333] text-[#F9F9F9] focus:outline-none focus:border-[#F9F9F9]"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-[#888888] mb-1">[PASSWORD]</label>
              <input
                type="password"
                required
                value={loginState.password}
                onChange={(e) => setLoginState({ ...loginState, password: e.target.value })}
                className="w-full px-3 py-2.5 rounded bg-[#0e0e0e] border border-[#333333] text-[#F9F9F9] focus:outline-none focus:border-[#F9F9F9]"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded font-semibold text-xs bg-[#F9F9F9] text-[#131313] hover:bg-[#e2e2e2] transition cursor-pointer"
            >
              [SIGN IN]
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard View
  const { services, portfolios, education, skills } = data || {};

  return (
    <div className="min-h-screen bg-[#131313] text-[#e5e2e1] font-mono">
      {/* Header */}
      <header className="bg-[#1A1A1A] border-b border-[#333333] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded bg-[#0e0e0e] border border-[#333333] text-[#6fdd78] flex items-center justify-center">
            <Shield className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[#F9F9F9] text-sm">[PORTFOLIO ADMIN]</span>
        </div>
        <div className="flex items-center space-x-3">
          <a
            href={PUBLIC_URL}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded bg-[#2EA043] text-[#00390e] text-xs font-semibold hover:opacity-90 transition flex items-center space-x-1.5"
          >
            <span>[LIVE EDIT ON WEBSITE]</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded bg-[#222222] border border-[#333333] text-[#888888] hover:text-[#F9F9F9] text-xs font-semibold transition flex items-center space-x-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>[LOGOUT]</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-6 py-8 space-y-6">
        {/* Welcome Card */}
        <div className="p-5 rounded bg-[#1A1A1A] border border-[#333333] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-base font-bold text-[#F9F9F9]">Welcome back, {auth.username}! 👋</h2>
            <p className="text-xs text-[#888888] mt-1">
              Auth token is securely stored in HttpOnly Cookie. In-Context Editing is active on the main website.
            </p>
          </div>
          <a
            href={PUBLIC_URL}
            className="px-3.5 py-2 rounded bg-[#F9F9F9] text-[#131313] text-xs font-bold transition flex items-center space-x-1.5"
          >
            <span>[OPEN USER SITE]</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#1A1A1A] border border-[#333333] p-4 rounded">
            <Wrench className="w-4 h-4 text-[#6fdd78] mb-1" />
            <span className="text-xl font-bold text-[#F9F9F9] block">{services?.length || 0}</span>
            <span className="text-[10px] text-[#888888] uppercase font-semibold">Services</span>
          </div>
          <div className="bg-[#1A1A1A] border border-[#333333] p-4 rounded">
            <Briefcase className="w-4 h-4 text-[#6fdd78] mb-1" />
            <span className="text-xl font-bold text-[#F9F9F9] block">{portfolios?.length || 0}</span>
            <span className="text-[10px] text-[#888888] uppercase font-semibold">Portfolios</span>
          </div>
          <div className="bg-[#1A1A1A] border border-[#333333] p-4 rounded">
            <GraduationCap className="w-4 h-4 text-[#6fdd78] mb-1" />
            <span className="text-xl font-bold text-[#F9F9F9] block">{education?.length || 0}</span>
            <span className="text-[10px] text-[#888888] uppercase font-semibold">Education</span>
          </div>
          <div className="bg-[#1A1A1A] border border-[#333333] p-4 rounded">
            <Cpu className="w-4 h-4 text-[#6fdd78] mb-1" />
            <span className="text-xl font-bold text-[#F9F9F9] block">{skills?.length || 0}</span>
            <span className="text-[10px] text-[#888888] uppercase font-semibold">Skills</span>
          </div>
        </div>

        {/* Content Summary Tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Services Table */}
          <div className="bg-[#1A1A1A] border border-[#333333] rounded p-5">
            <h3 className="text-sm font-bold text-[#F9F9F9] mb-3 flex items-center">
              <Wrench className="w-4 h-4 mr-2 text-[#6fdd78]" /> Services Overview
            </h3>
            <div className="space-y-2">
              {services?.map((s) => (
                <div key={s.id} className="p-2.5 rounded bg-[#0e0e0e] border border-[#333333] flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#F9F9F9]">{s.title}</span>
                  <span className="text-[#888888] truncate max-w-[180px]">{s.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Portfolios Table */}
          <div className="bg-[#1A1A1A] border border-[#333333] rounded p-5">
            <h3 className="text-sm font-bold text-[#F9F9F9] mb-3 flex items-center">
              <Briefcase className="w-4 h-4 mr-2 text-[#6fdd78]" /> Featured Portfolios
            </h3>
            <div className="space-y-2">
              {portfolios?.map((p) => (
                <div key={p.id} className="p-2.5 rounded bg-[#0e0e0e] border border-[#333333] flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#F9F9F9]">{p.title}</span>
                  <span className="px-2 py-0.5 rounded bg-[#1A1A1A] text-[#6fdd78] text-[10px] border border-[#333333]">[{p.tags}]</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
