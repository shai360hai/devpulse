'use client';

import React, { useState } from 'react';

interface ChartData {
  weeklyFocusMinutes: { day: string; minutes: number }[];
  tasksByStatus: {
    backlog: number;
    in_progress: number;
    review: number;
    done: number;
  };
}

export default function DashboardCharts({ data }: { data: ChartData }) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredDonut, setHoveredDonut] = useState<string | null>(null);

  const { weeklyFocusMinutes, tasksByStatus } = data;

  // 1. Bar Chart Calculations (Weekly Focus Time)
  const maxMinutes = Math.max(...weeklyFocusMinutes.map(d => d.minutes), 60); // min height scaling
  const chartHeight = 160;
  const chartWidth = 500;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  
  const graphWidth = chartWidth - paddingLeft - paddingRight;
  const graphHeight = chartHeight - paddingTop - paddingBottom;
  
  const barWidth = 35;
  const barSpacing = (graphWidth - barWidth * weeklyFocusMinutes.length) / (weeklyFocusMinutes.length - 1);

  // 2. Donut Chart Calculations (Tasks by Status)
  const { backlog, in_progress, review, done } = tasksByStatus;
  const totalTasks = backlog + in_progress + review + done;
  
  const donutColors: Record<string, string> = {
    backlog: 'hsl(var(--muted-fg))',
    in_progress: 'hsl(var(--primary))',
    review: 'hsl(var(--secondary))',
    done: 'hsl(var(--success))',
  };

  const donutLabels: Record<string, string> = {
    backlog: 'Backlog',
    in_progress: 'In Progress',
    review: 'In Review',
    done: 'Completed',
  };

  const r = 50;
  const circumference = 2 * Math.PI * r; // ~314.159
  let accumulatedPercentage = 0;

  const donutSegments = [
    { key: 'backlog', value: backlog },
    { key: 'in_progress', value: in_progress },
    { key: 'review', value: review },
    { key: 'done', value: done },
  ].filter(segment => segment.value > 0).map(segment => {
    const percentage = (segment.value / totalTasks) * 100;
    const strokeDasharray = `${(percentage * circumference) / 100} ${circumference}`;
    const strokeDashoffset = -((accumulatedPercentage * circumference) / 100);
    accumulatedPercentage += percentage;
    return {
      ...segment,
      percentage,
      strokeDasharray,
      strokeDashoffset,
      color: donutColors[segment.key],
    };
  });

  return (
    <div className="analytics-row">
      {/* 1. Bar Chart */}
      <div className="glass-card">
        <h3 className="stat-title" style={{ marginBottom: '0.25rem' }}>Weekly Focus Activity</h3>
        <p className="page-subtitle" style={{ marginBottom: '1rem' }}>Pomodoro focus minutes logged per day</p>
        
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="chart-svg">
          {/* Y Axis Guide Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const y = paddingTop + graphHeight * (1 - ratio);
            const val = Math.round(maxMinutes * ratio);
            return (
              <g key={i}>
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={chartWidth - paddingRight} 
                  y2={y} 
                  className="chart-grid-line" 
                />
                <text 
                  x={paddingLeft - 10} 
                  y={y + 4} 
                  className="chart-axis-label" 
                  textAnchor="end"
                >
                  {val}m
                </text>
              </g>
            );
          })}

          {/* Bar Chart bars */}
          {weeklyFocusMinutes.map((item, index) => {
            const x = paddingLeft + index * (barWidth + barSpacing);
            const valRatio = item.minutes / maxMinutes;
            const barHeight = Math.max(valRatio * graphHeight, 4); // minimum height to show something
            const y = paddingTop + graphHeight - barHeight;

            return (
              <g key={index}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  className="chart-bar"
                  onMouseEnter={() => setHoveredBar(index)}
                  onMouseLeave={() => setHoveredBar(null)}
                />
                
                {/* Floating tooltip on hover */}
                {hoveredBar === index && (
                  <g>
                    <rect
                      x={x - 10}
                      y={y - 28}
                      width={barWidth + 20}
                      height={20}
                      rx="4"
                      fill="hsl(var(--bg-input))"
                      stroke="hsl(var(--border))"
                      strokeWidth="1"
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 14}
                      className="chart-tooltip-text"
                    >
                      {item.minutes}m
                    </text>
                  </g>
                )}

                {/* Day label */}
                <text
                  x={x + barWidth / 2}
                  y={chartHeight - 10}
                  className="chart-axis-label"
                  textAnchor="middle"
                >
                  {item.day}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 2. Donut Chart */}
      <div className="glass-card activity-card">
        <h3 className="stat-title" style={{ marginBottom: '0.25rem' }}>Work Breakdown</h3>
        <p className="page-subtitle" style={{ marginBottom: '1rem' }}>Task distribution by status</p>
        
        {totalTasks === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-fg))', textAlign: 'center' }}>No tasks found.<br />Create tasks on the Kanban board to view statistics.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '100%', gap: '1rem' }}>
            <svg width="140" height="140" viewBox="0 0 140 140" style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}>
              <circle
                cx="70"
                cy="70"
                r={r}
                fill="none"
                stroke="hsl(var(--border))"
                strokeWidth="16"
              />
              {donutSegments.map((segment) => (
                <circle
                  key={segment.key}
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={hoveredDonut === segment.key ? '22' : '16'}
                  strokeDasharray={segment.strokeDasharray}
                  strokeDashoffset={segment.strokeDashoffset}
                  className="donut-segment"
                  style={{
                    filter: hoveredDonut === segment.key ? `drop-shadow(0px 0px 6px ${segment.color}80)` : 'none'
                  }}
                  onMouseEnter={() => setHoveredDonut(segment.key)}
                  onMouseLeave={() => setHoveredDonut(null)}
                />
              ))}
              
              {/* Dynamic center text based on hover */}
              <g style={{ transform: 'rotate(90deg)', transformOrigin: '70px 70px' }}>
                <text
                  x="70"
                  y="68"
                  textAnchor="middle"
                  fill="hsl(var(--foreground))"
                  style={{ fontSize: '1.25rem', fontWeight: 800 }}
                >
                  {hoveredDonut ? tasksByStatus[hoveredDonut as keyof typeof tasksByStatus] : totalTasks}
                </text>
                <text
                  x="70"
                  y="84"
                  textAnchor="middle"
                  fill="hsl(var(--muted))"
                  style={{ fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                >
                  {hoveredDonut ? donutLabels[hoveredDonut] : 'Total Tasks'}
                </text>
              </g>
            </svg>

            {/* Custom Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
              {Object.entries(tasksByStatus).map(([status, val]) => {
                const pct = totalTasks > 0 ? Math.round((val / totalTasks) * 100) : 0;
                return (
                  <div 
                    key={status} 
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      opacity: hoveredDonut && hoveredDonut !== status ? 0.4 : 1,
                      transition: 'opacity 0.2s ease'
                    }}
                    onMouseEnter={() => setHoveredDonut(status)}
                    onMouseLeave={() => setHoveredDonut(null)}
                  >
                    <span 
                      style={{ 
                        width: '8px', 
                        height: '8px', 
                        borderRadius: '50%', 
                        backgroundColor: donutColors[status],
                        boxShadow: `0 0 6px ${donutColors[status]}80`
                      }} 
                    />
                    <span style={{ fontWeight: 600, minWidth: '80px', color: 'hsl(var(--foreground))' }}>
                      {donutLabels[status]}
                    </span>
                    <span style={{ color: 'hsl(var(--muted-fg))', fontWeight: 500 }}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
