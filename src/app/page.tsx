'use client';

import React, { useState, useEffect } from 'react';
import DashboardCharts from '@/components/DashboardCharts';
import { DashboardStats } from '@/lib/types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const res = await fetch('/api/analytics');
        if (!res.ok) throw new Error('Failed to load productivity metrics');
        const data = await res.json();
        setStats(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const formatHours = (seconds: number) => {
    const hours = seconds / 3600;
    return `${hours.toFixed(1)}h`;
  };

  const getGreeting = () => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <p style={{ color: 'hsl(var(--muted))' }}>Initializing Developer Dashboard...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="glass-card" style={{ borderLeftColor: 'hsl(var(--danger))', padding: '2rem' }}>
        <h2 style={{ color: 'hsl(var(--danger))', marginBottom: '0.5rem' }}>Failed to Load Dashboard</h2>
        <p>{error || 'An unexpected error occurred while compiling analytics data.'}</p>
      </div>
    );
  }

  return (
    <>
      <div className="header-container">
        <div>
          <h1 className="page-title">{getGreeting()}, Developer</h1>
          <p className="page-subtitle">Welcome back. Here is your productivity summary for the week.</p>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Focus Time</span>
            <div className="stat-icon" style={{ color: 'hsl(var(--primary))' }}>⏱️</div>
          </div>
          <span className="stat-value">{formatHours(stats.totalFocusTime)}</span>
          <span className="stat-footer">Total Pomodoro duration logged</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Project Tasks</span>
            <div className="stat-icon" style={{ color: 'hsl(var(--success))' }}>📊</div>
          </div>
          <span className="stat-value">{stats.completedTasks} <span style={{ fontSize: '1.25rem', color: 'hsl(var(--muted))' }}>/ {stats.totalTasks}</span></span>
          <span className="stat-footer">{stats.totalTasks - stats.completedTasks} active tasks remaining</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Saved Code</span>
            <div className="stat-icon" style={{ color: 'hsl(var(--secondary))' }}>💾</div>
          </div>
          <span className="stat-value">{stats.totalSnippets}</span>
          <span className="stat-footer">Modular code snippets cataloged</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span className="stat-title">Coding Streak</span>
            <div className="stat-icon" style={{ color: 'hsl(var(--warning))' }}>🔥</div>
          </div>
          <span className="stat-value">{stats.codingStreak} <span style={{ fontSize: '1.25rem', color: 'hsl(var(--muted))' }}>days</span></span>
          <span className="stat-footer">Consecutive active coding days</span>
        </div>
      </div>

      {/* Chart components */}
      <DashboardCharts data={{
        weeklyFocusMinutes: stats.weeklyFocusMinutes,
        tasksByStatus: stats.tasksByStatus
      }} />

      {/* Recent Activity Log Row */}
      <div className="glass-card" style={{ marginTop: '1.5rem' }}>
        <h3 className="stat-title" style={{ marginBottom: '0.25rem' }}>Workspace Activity Feed</h3>
        <p className="page-subtitle">Real-time log of your recent repository and focus actions</p>
        
        <div className="activity-list">
          {stats.recentActivities.map((act) => (
            <div key={act.id} className="activity-item">
              <span className={`activity-bullet bullet-${act.type}`} />
              <div className="activity-text-container">
                <span className="activity-desc">{act.description}</span>
                <span className="activity-time">
                  {new Date(act.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
          ))}

          {stats.recentActivities.length === 0 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', border: '1px dashed hsl(var(--border))', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-fg))' }}>No recent workspace activity recorded.</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
