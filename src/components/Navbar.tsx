'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<string>('cyberpunk');

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('devpulse-theme') || 'cyberpunk';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    localStorage.setItem('devpulse-theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">⚡</div>
        <span className="brand-name">DevPulse</span>
      </div>

      <nav className="nav-links">
        <Link 
          href="/" 
          className={`nav-link ${pathname === '/' ? 'active' : ''}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="7" height="9" x="3" y="3" rx="1" />
            <rect width="7" height="5" x="14" y="3" rx="1" />
            <rect width="7" height="9" x="14" y="12" rx="1" />
            <rect width="7" height="5" x="3" y="16" rx="1" />
          </svg>
          <span>Dashboard</span>
        </Link>

        <Link 
          href="/tasks" 
          className={`nav-link ${pathname === '/tasks' ? 'active' : ''}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="18" x="3" y="3" rx="2" />
            <path d="M12 8v8" />
            <path d="M8 12h8" />
          </svg>
          <span>Kanban Board</span>
        </Link>

        <Link 
          href="/focus" 
          className={`nav-link ${pathname === '/focus' ? 'active' : ''}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span>Focus Room</span>
        </Link>

        <Link 
          href="/snippets" 
          className={`nav-link ${pathname === '/snippets' ? 'active' : ''}`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
            <line x1="10" x2="14" y1="22" y2="2" />
          </svg>
          <span>Code Snippets</span>
        </Link>
      </nav>

      <div className="theme-selector-container">
        <h4 className="theme-label">Interface Theme</h4>
        <div className="theme-buttons">
          <button 
            onClick={() => handleThemeChange('cyberpunk')}
            className={`theme-btn ${theme === 'cyberpunk' ? 'active' : ''}`}
            title="Cyberpunk Dark"
          >
            Neon
          </button>
          <button 
            onClick={() => handleThemeChange('nord')}
            className={`theme-btn ${theme === 'nord' ? 'active' : ''}`}
            title="Nordic Frost"
          >
            Nord
          </button>
          <button 
            onClick={() => handleThemeChange('minimal')}
            className={`theme-btn ${theme === 'minimal' ? 'active' : ''}`}
            title="Minimalist"
          >
            Mono
          </button>
        </div>
      </div>
    </aside>
  );
}
