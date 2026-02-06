/**
 * Header Component
 * TaskOwl - Ana başlık
 */

import { useState, useEffect } from 'react';
import { getStats, Stats } from '../utils/api';

export function Header() {
  const [time, setTime] = useState(new Date());
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    getStats().then(setStats);
    const interval = setInterval(() => getStats().then(setStats), 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <span className="text-3xl">🦉</span>
            <div>
              <h1 className="text-xl font-bold text-white">TaskOwl</h1>
              <p className="text-xs text-gray-500">İş Takip Asistanı</p>
            </div>
          </div>

          {/* Stats */}
          {stats && (
            <div className="hidden md:flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <span className="text-gray-500">Bekleyen:</span>
                <span className="text-yellow-400 font-medium">{stats.todo}</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-gray-500">Devam:</span>
                <span className="text-blue-400 font-medium">{stats.in_progress}</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-gray-500">Bitti:</span>
                <span className="text-green-400 font-medium">{stats.done}</span>
              </div>
              {stats.urgent > 0 && (
                <div className="flex items-center space-x-1">
                  <span className="text-red-400">🔴 {stats.urgent} acil</span>
                </div>
              )}
              {stats.overdue > 0 && (
                <div className="flex items-center space-x-1">
                  <span className="text-red-400">⚠️ {stats.overdue} gecikmiş</span>
                </div>
              )}
            </div>
          )}

          {/* Time */}
          <div className="text-right">
            <div className="text-sm font-mono text-white">
              {time.toLocaleTimeString('tr-TR')}
            </div>
            <div className="text-xs text-gray-500">
              {time.toLocaleDateString('tr-TR', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short' 
              })}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
