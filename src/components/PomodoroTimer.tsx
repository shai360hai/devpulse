'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Task } from '@/lib/types';

type TimerMode = 'pomodoro' | 'short' | 'long';

const MODE_TIMES: Record<TimerMode, number> = {
  pomodoro: 25 * 60, // 25 minutes in seconds
  short: 5 * 60,
  long: 15 * 60,
};

export default function PomodoroTimer() {
  const searchParams = useSearchParams();
  const urlTaskId = searchParams.get('taskId');

  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(MODE_TIMES.pomodoro);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // SVG parameters
  const r = 120;
  const circumference = 2 * Math.PI * r; // ~753.98
  const strokeDashoffset = circumference - (timeLeft / MODE_TIMES[mode]) * circumference;

  // Fetch uncompleted tasks for selector
  useEffect(() => {
    async function loadTasks() {
      try {
        const res = await fetch('/api/tasks');
        if (res.ok) {
          const allTasks: Task[] = await res.json();
          // Filter only uncompleted tasks
          setTasks(allTasks.filter(t => t.status !== 'done'));
        }
      } catch (err) {
        console.error('Failed to load tasks for timer selector', err);
      }
    }
    loadTasks();
  }, []);

  // Sync urlTaskId if present
  useEffect(() => {
    if (urlTaskId) {
      setSelectedTaskId(urlTaskId);
    }
  }, [urlTaskId, tasks]);

  // Audio Context synth beep
  const playSoundAlert = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Play a nice double-tone chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880.00, ctx.currentTime + 0.15); // A5
      
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.log('Audio chiming failed:', e);
    }
  };

  // Timer Countdown Logic
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  // Reset timer on mode change
  useEffect(() => {
    setIsActive(false);
    setTimeLeft(MODE_TIMES[mode]);
  }, [mode]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODE_TIMES[mode]);
  };

  // Skip timer feature for demo/testing speeds
  const triggerSpeedRun = () => {
    if (isActive) {
      setTimeLeft(3); // Set remaining time to 3 seconds for instant check
    }
  };

  const handleTimerComplete = async () => {
    setIsActive(false);
    playSoundAlert();
    
    // Log focus session in DB
    const duration = MODE_TIMES[mode];
    const taskIdPayload = selectedTaskId ? parseInt(selectedTaskId, 10) : null;
    
    try {
      const res = await fetch('/api/focus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: taskIdPayload,
          duration,
        }),
      });
      
      if (!res.ok) throw new Error('Failed to log session');
      
      alert(`🎉 Focus interval completed! Saved a ${duration / 60}m session in your workspace.`);
    } catch (err: any) {
      console.error(err);
      alert('Focus finished, but API failed to log stats.');
    } finally {
      setTimeLeft(MODE_TIMES[mode]);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="focus-container">
      {/* Timer circular view */}
      <div className="glass-card timer-box">
        <div className="timer-modes">
          {(['pomodoro', 'short', 'long'] as TimerMode[]).map(m => (
            <button
              key={m}
              className={`timer-mode-btn ${mode === m ? 'active' : ''}`}
              onClick={() => setMode(m)}
            >
              {m === 'pomodoro' ? 'Pomodoro Focus' : m === 'short' ? 'Short Break' : 'Long Break'}
            </button>
          ))}
        </div>

        <div className="timer-circle-container">
          <svg width="260" height="260" viewBox="0 0 260 260">
            <circle
              cx="130"
              cy="130"
              r={r}
              className="timer-circle-bg"
            />
            <circle
              cx="130"
              cy="130"
              r={r}
              className="timer-circle-progress"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                stroke: mode === 'pomodoro' 
                  ? 'hsl(var(--primary))' 
                  : mode === 'short' 
                  ? 'hsl(var(--success))' 
                  : 'hsl(var(--secondary))',
                filter: `drop-shadow(0px 0px 8px ${
                  mode === 'pomodoro' 
                    ? 'hsl(var(--primary) / 30%)' 
                    : mode === 'short' 
                    ? 'hsl(var(--success) / 30%)' 
                    : 'hsl(var(--secondary) / 30%)'
                })`
              }}
            />
          </svg>
          <div className="timer-countdown">
            <span>{formatTime(timeLeft)}</span>
            <span className="timer-subtext">
              {isActive ? 'Keep Focusing' : 'Time Paused'}
            </span>
          </div>
        </div>

        <div className="timer-controls">
          <button onClick={resetTimer} className="timer-ctrl-btn timer-btn-reset" title="Reset countdown">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>

          <button 
            onClick={toggleTimer} 
            className={`timer-ctrl-btn ${isActive ? 'timer-btn-pause' : 'timer-btn-play'}`}
            title={isActive ? 'Pause timer' : 'Start focus session'}
          >
            {isActive ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: '2px' }}>
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
          </button>

          {isActive && (
            <button 
              onClick={triggerSpeedRun} 
              className="timer-ctrl-btn timer-btn-reset" 
              style={{ fontSize: '0.65rem', fontWeight: 700 }}
              title="Test/Demo: Finish session instantly"
            >
              SKIP
            </button>
          )}
        </div>
      </div>

      {/* Timer settings card */}
      <div className="glass-card timer-settings-card">
        <h3 className="stat-title">Focus Target</h3>
        <p className="page-subtitle">Select a task from your active Kanban board to link your logged focus minutes and build productivity analytics.</p>
        
        <div className="form-group" style={{ marginTop: '0.5rem' }}>
          <label className="form-label">Associate active task</label>
          <select 
            className="timer-task-select"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
          >
            <option value="">-- General Unassigned Focus --</option>
            {tasks.map(task => (
              <option key={task.id} value={task.id}>
                {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'} {task.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginTop: '0.5rem', borderTop: '1px solid hsl(var(--border))', paddingTop: '1.25rem' }}>
          <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem' }}>Focus Tips:</h4>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.8rem', color: 'hsl(var(--muted))', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <li>Work intensely for 25 minutes, avoiding any notification tabs.</li>
            <li>Take a 5-minute break to walk, stretch, or grab water.</li>
            <li>After four focus blocks, reward yourself with a longer 15-minute rest.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
