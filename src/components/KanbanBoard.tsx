'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Task, TaskStatus, TaskPriority } from '@/lib/types';

export default function KanbanBoard() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Task creation/editing form states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDesc, setFormDesc] = useState<string>('');
  const [formPriority, setFormPriority] = useState<TaskPriority>('medium');
  const [formStatus, setFormStatus] = useState<TaskStatus>('backlog');
  const [formTime, setFormTime] = useState<number>(1);

  // Fetch tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/tasks');
      if (!res.ok) throw new Error('Failed to load tasks');
      const data = await res.json();
      setTasks(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDesc('');
    setFormPriority('medium');
    setFormStatus('backlog');
    setFormTime(1);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDesc(task.description);
    setFormPriority(task.priority);
    setFormStatus(task.status);
    setFormTime(task.estimatedTime);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const payload = {
      title: formTitle,
      description: formDesc,
      priority: formPriority,
      status: formStatus,
      estimatedTime: formTime,
    };

    try {
      if (editingTask) {
        // Update task
        const res = await fetch(`/api/tasks/${editingTask.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to update task');
      } else {
        // Create task
        const res = await fetch('/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to create task');
      }
      setIsModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleMoveStatus = async (task: Task, newStatus: TaskStatus) => {
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update task status');
      fetchTasks();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete task');
      fetchTasks();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleStartTimer = (taskId: number) => {
    router.push(`/focus?taskId=${taskId}`);
  };

  const columns: { status: TaskStatus; label: string; icon: string }[] = [
    { status: 'backlog', label: 'Backlog', icon: '📁' },
    { status: 'in_progress', label: 'In Progress', icon: '⚡' },
    { status: 'review', label: 'In Review', icon: '👁️' },
    { status: 'done', label: 'Completed', icon: '✅' },
  ];

  if (loading && tasks.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <p style={{ color: 'hsl(var(--muted))' }}>Loading project workflow...</p>
      </div>
    );
  }

  return (
    <>
      <div className="header-container">
        <div>
          <h1 className="page-title">Project Workflow</h1>
          <p className="page-subtitle">Manage tasks, assign urgency, and focus on items.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5v14" />
          </svg>
          New Task
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderLeftColor: 'hsl(var(--danger))', marginBottom: '1.5rem', padding: '1rem' }}>
          <p style={{ color: 'hsl(var(--danger))', fontSize: '0.9rem' }}>⚠️ Error: {error}</p>
        </div>
      )}

      <div className="kanban-grid">
        {columns.map((col) => {
          const columnTasks = tasks.filter((t) => t.status === col.status);

          return (
            <div key={col.status} className="kanban-column">
              <div className="column-header">
                <span className="column-title">
                  <span>{col.icon}</span>
                  <span>{col.label}</span>
                </span>
                <span className="column-count">{columnTasks.length}</span>
              </div>

              <div className="kanban-cards">
                {columnTasks.map((task) => (
                  <div 
                    key={task.id} 
                    className={`task-card task-card-${task.priority}`}
                    onClick={() => handleOpenEditModal(task)}
                  >
                    <div className="task-card-header">
                      <h4 className="task-card-title">{task.title}</h4>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                    </div>

                    {task.description && (
                      <p className="task-card-desc">{task.description}</p>
                    )}

                    <div className="task-card-footer" onClick={(e) => e.stopPropagation()}>
                      <div className="task-card-time">
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span>{task.estimatedTime}h</span>
                      </div>

                      <div className="task-actions">
                        {/* Pomodoro quick link */}
                        {task.status !== 'done' && (
                          <button 
                            className="task-action-btn task-action-btn-success"
                            onClick={() => handleStartTimer(task.id)}
                            title="Start focus timer on this task"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" />
                              <polygon points="10 8 16 12 10 16 10 8" />
                            </svg>
                          </button>
                        )}
                        
                        {/* Quick state movements */}
                        {col.status !== 'backlog' && (
                          <button 
                            className="task-action-btn"
                            onClick={() => {
                              const steps: TaskStatus[] = ['backlog', 'in_progress', 'review', 'done'];
                              const currentIdx = steps.indexOf(col.status);
                              handleMoveStatus(task, steps[currentIdx - 1]);
                            }}
                            title="Move back"
                          >
                            ◀
                          </button>
                        )}
                        {col.status !== 'done' && (
                          <button 
                            className="task-action-btn"
                            onClick={() => {
                              const steps: TaskStatus[] = ['backlog', 'in_progress', 'review', 'done'];
                              const currentIdx = steps.indexOf(col.status);
                              handleMoveStatus(task, steps[currentIdx + 1]);
                            }}
                            title="Move forward"
                          >
                            ▶
                          </button>
                        )}
                        
                        <button 
                          className="task-action-btn" 
                          style={{ color: 'hsl(var(--danger) / 75%)' }}
                          onClick={() => handleDelete(task.id)}
                          title="Delete task"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {columnTasks.length === 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '2rem', border: '1px dashed hsl(var(--border))', borderRadius: '12px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-fg))', textAlign: 'center' }}>Empty column</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT DIALOG MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1.5rem' }}>
              {editingTask ? 'Edit Task Info' : 'Create Project Task'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="What needs to be done?"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="input-field" 
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Provide supporting context or checklist details..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Status Column</label>
                  <select 
                    className="input-field"
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                  >
                    <option value="backlog">Backlog</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Completed</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority Alert</label>
                  <select 
                    className="input-field"
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                  >
                    <option value="low">🟢 Low Priority</option>
                    <option value="medium">🟡 Medium Priority</option>
                    <option value="high">🔴 High Priority</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Estimated Effort (Hours)</label>
                <input 
                  type="number" 
                  className="input-field" 
                  value={formTime}
                  onChange={(e) => setFormTime(Math.max(0.5, parseFloat(e.target.value) || 0))}
                  step="0.5"
                  min="0.5"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '2rem' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
