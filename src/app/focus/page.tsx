import { Suspense } from 'react';
import PomodoroTimer from '@/components/PomodoroTimer';

export default function FocusPage() {
  return (
    <>
      <div className="header-container" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Focus Room</h1>
          <p className="page-subtitle">Block out distractions, manage intervals, and track sprints.</p>
        </div>
      </div>
      
      <Suspense fallback={
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <p style={{ color: 'hsl(var(--muted))' }}>Initializing Pomodoro Timer...</p>
        </div>
      }>
        <PomodoroTimer />
      </Suspense>
    </>
  );
}
