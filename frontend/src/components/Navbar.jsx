'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Home,
  Calendar,
  CheckSquare,
  FileText,
  Timer,
  Plus,
  Sun,
  Moon,
  LogOut,
  RotateCcw,
  User,
} from 'lucide-react';
import { api } from '../lib/api';

export default function Navbar({ onOpenQuickAdd, onDataRefresh }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, updateProfile, isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [reseeding, setReseeding] = useState(false);

  const navItems = [
    { label: 'Today', href: '/', icon: Home, color: 'text-[#46a302]' },
    { label: 'Calendar', href: '/calendar', icon: Calendar, color: 'text-[#1899d6]' },
    { label: 'Tasks', href: '/tasks', icon: CheckSquare, color: 'text-[#e08400]' },
    { label: 'Focus', href: '/focus', icon: Timer, color: 'text-[#ff4b4b]' },
    { label: 'Notes', href: '/notes', icon: FileText, color: 'text-[#2bb673]' },
  ];

  const handleReseed = async () => {
    try {
      setReseeding(true);
      await api.reseedDemo();
      if (onDataRefresh) onDataRefresh();
    } catch (e) {
      alert('Failed: ' + e.message);
    } finally {
      setReseeding(false);
      setProfileOpen(false);
    }
  };

  const handleSaveName = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      updateProfile({ name: nameInput.trim() });
    }
    setEditingName(false);
    setProfileOpen(false);
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (!isAuthenticated) return null;

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex flex-col justify-between w-60 shrink-0 border-r border-border-subtle-light dark:border-border-subtle-dark bg-surface-light dark:bg-surface-dark sticky top-0 h-screen px-4 py-5 z-30">
        <div className="space-y-6">
          <Link href="/" className="flex items-center gap-2.5 px-2 group">
            <div className="w-9 h-9 rounded-xl bg-duo-green text-white flex items-center justify-center shadow-sm shrink-0">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-black text-xl tracking-tight text-duo-greenDark dark:text-duo-green block leading-none">
                zenspace
              </span>
              <span className="text-[11px] font-semibold text-ink-muted-light dark:text-ink-muted-dark mt-0.5 block">
                Task &amp; Notes Hub
              </span>
            </div>
          </Link>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-display font-bold text-sm transition-all ${
                    isActive
                      ? 'bg-duo-greenTint dark:bg-duo-greenTintDark text-duo-greenDark dark:text-duo-green border border-[#b7ea96] dark:border-[#3c6e26]'
                      : 'text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark border border-transparent'
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-duo-greenDark dark:text-duo-green' : item.color}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <button
            onClick={onOpenQuickAdd}
            className="btn-duo-green w-full h-11 px-4 flex items-center justify-center gap-2 text-xs uppercase tracking-wide"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
            <span>Quick Add</span>
          </button>
        </div>

        <div className="space-y-3 pt-4 border-t border-border-subtle-light dark:border-border-subtle-dark">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-medium text-ink-muted-light dark:text-ink-muted-dark">
              Appearance
            </span>
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition"
            >
              {isDark ? <Sun className="w-4 h-4 text-duo-gold" /> : <Moon className="w-4 h-4 text-ink-secondary-light" />}
            </button>
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setEditingName(false);
              }}
              className="w-full flex items-center gap-2.5 p-2 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition text-left"
            >
              <div className="w-8 h-8 rounded-full bg-duo-green text-white flex items-center justify-center font-display font-bold text-xs shrink-0">
                {user?.name ? user.name.slice(0, 1).toUpperCase() : 'A'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold text-xs text-ink-primary-light dark:text-ink-primary-dark truncate">
                  {user?.name || 'Alex Rivera'}
                </p>
                <p className="text-[11px] text-ink-muted-light dark:text-ink-muted-dark truncate">
                  {user?.workspace || 'Personal & Study'}
                </p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-full rounded-xl bg-surface-light dark:bg-surface-dark border border-border-subtle-light dark:border-border-subtle-dark shadow-lg py-1.5 px-1.5 z-50 text-xs space-y-1">
                {editingName ? (
                  <form onSubmit={handleSaveName} className="p-1 space-y-2">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Your name..."
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-duo-green bg-canvas-light dark:bg-canvas-dark text-xs outline-none"
                    />
                    <button type="submit" className="btn-duo-green w-full py-1.5 text-[11px]">
                      Save
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => {
                      setNameInput(user?.name || '');
                      setEditingName(true);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition"
                  >
                    <User className="w-3.5 h-3.5 text-duo-greenDark dark:text-duo-green" />
                    <span>Edit name</span>
                  </button>
                )}

                <button
                  onClick={handleReseed}
                  disabled={reseeding}
                  className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-ink-secondary-light dark:text-ink-secondary-dark hover:bg-surface-muted-light dark:hover:bg-surface-muted-dark transition"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${reseeding ? 'animate-spin text-duo-green' : ''}`} />
                  <span>Reset sample data</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 font-medium text-duo-coral hover:bg-duo-coralTint dark:hover:bg-rose-950/30 transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="md:hidden sticky top-0 z-40 w-full bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-b border-border-subtle-light dark:border-border-subtle-dark px-4 py-2.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-duo-green text-white flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="font-display font-black text-lg text-duo-greenDark dark:text-duo-green">
            zenspace
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenQuickAdd}
            title="Quick Add"
            className="btn-duo-green px-2.5 py-1.5 text-xs flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
            <span>Add</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-xl border border-border-subtle-light dark:border-border-subtle-dark"
          >
            {isDark ? <Sun className="w-4 h-4 text-duo-gold" /> : <Moon className="w-4 h-4 text-ink-secondary-light" />}
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-border-subtle-light dark:border-border-subtle-dark px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-display font-bold transition ${
                isActive
                  ? 'text-duo-greenDark dark:text-duo-green bg-duo-greenTint dark:bg-duo-greenTintDark'
                  : 'text-ink-muted-light dark:text-ink-muted-dark'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
