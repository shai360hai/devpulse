'use client';

import React, { useState, useEffect } from 'react';
import { Snippet } from '@/lib/types';

// Simple client-side custom code highlighter
function highlightCode(code: string, language: string) {
  if (!code) return '';
  
  // Escape HTML tags to prevent injections
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (language === 'typescript' || language === 'javascript' || language === 'json') {
    // Keywords coloring
    const keywords = [
      'const', 'let', 'var', 'function', 'return', 'import', 'export', 
      'from', 'default', 'class', 'extends', 'if', 'else', 'for', 
      'while', 'async', 'await', 'try', 'catch', 'finally', 'new', 'type', 'interface'
    ];
    
    // Highlight keywords
    keywords.forEach(keyword => {
      const reg = new RegExp(`\\b${keyword}\\b`, 'g');
      escaped = escaped.replace(reg, `<span style="color: #c678dd; font-weight: bold;">${keyword}</span>`);
    });

    // Highlight functions
    escaped = escaped.replace(/\b(\w+)(?=\()/g, '<span style="color: #61afef;">$1</span>');

    // Highlight strings
    escaped = escaped.replace(/(['"`])(.*?)\1/g, '<span style="color: #98c379;">$1$2$1</span>');

    // Highlight comments
    escaped = escaped.replace(/(\/\/.*)/g, '<span style="color: #5c6370; font-style: italic;">$1</span>');
  } else if (language === 'css') {
    // CSS rules highlight
    escaped = escaped.replace(/(\.[a-zA-Z0-9_-]+)/g, '<span style="color: #61afef;">$1</span>');
    escaped = escaped.replace(/([a-zA-Z0-9_-]+)(?=\s*:)/g, '<span style="color: #de5a6a;">$1</span>');
    escaped = escaped.replace(/(:\s*[^;]+;)/g, '<span style="color: #98c379;">$1</span>');
    escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color: #5c6370; font-style: italic;">$1</span>');
  }

  return escaped;
}

export default function SnippetList() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  // New Snippet Dialog form state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDesc, setFormDesc] = useState<string>('');
  const [formCode, setFormCode] = useState<string>('');
  const [formLang, setFormLang] = useState<string>('typescript');
  const [formTags, setFormTags] = useState<string>('');

  useEffect(() => {
    fetchSnippets();
  }, []);

  const fetchSnippets = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/snippets');
      if (!res.ok) throw new Error('Failed to load snippets');
      const data = await res.json();
      setSnippets(data);
      if (data.length > 0) {
        setSelectedSnippet(data[0]);
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!selectedSnippet) return;
    try {
      await navigator.clipboard.writeText(selectedSnippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this code snippet?')) return;
    try {
      const res = await fetch(`/api/snippets/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete snippet');
      
      const updated = snippets.filter(s => s.id !== id);
      setSnippets(updated);
      setSelectedSnippet(updated.length > 0 ? updated[0] : null);
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formCode.trim()) return;

    const parsedTags = formTags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const payload = {
      title: formTitle,
      description: formDesc,
      code: formCode,
      language: formLang,
      tags: parsedTags
    };

    try {
      const res = await fetch('/api/snippets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Failed to save snippet');
      const savedSnippet = await res.json();
      
      setSnippets([savedSnippet, ...snippets]);
      setSelectedSnippet(savedSnippet);
      setIsModalOpen(false);
      
      // Reset form
      setFormTitle('');
      setFormDesc('');
      setFormCode('');
      setFormLang('typescript');
      setFormTags('');
    } catch (e: any) {
      alert(e.message);
    }
  };

  // Filter snippets based on query
  const filteredSnippets = snippets.filter(s => {
    const query = searchQuery.toLowerCase();
    return (
      s.title.toLowerCase().includes(query) ||
      s.language.toLowerCase().includes(query) ||
      s.tags.some(tag => tag.includes(query)) ||
      s.description.toLowerCase().includes(query)
    );
  });

  return (
    <>
      <div className="header-container">
        <div>
          <h1 className="page-title">Code Snippets</h1>
          <p className="page-subtitle">Save, search, and reuse modular code snippets.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M12 5v14" />
          </svg>
          Save Snippet
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderLeftColor: 'hsl(var(--danger))', marginBottom: '1.5rem', padding: '1rem' }}>
          <p style={{ color: 'hsl(var(--danger))' }}>⚠️ Error: {error}</p>
        </div>
      )}

      {loading && snippets.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <p style={{ color: 'hsl(var(--muted))' }}>Loading snippet catalog...</p>
        </div>
      ) : (
        <div className="snippets-container">
          {/* Side panel */}
          <div className="snippets-sidebar">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input
                type="text"
                placeholder="Search by tag, language, title..."
                className="input-field"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="snippets-list">
              {filteredSnippets.map((snippet) => (
                <button
                  key={snippet.id}
                  className={`snippet-item-btn ${selectedSnippet?.id === snippet.id ? 'active' : ''}`}
                  onClick={() => setSelectedSnippet(snippet)}
                >
                  <span className="snippet-item-title">{snippet.title}</span>
                  <div className="snippet-item-meta">
                    <span style={{ color: 'hsl(var(--primary))', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 600 }}>
                      {snippet.language}
                    </span>
                    <span>{new Date(snippet.createdAt).toLocaleDateString()}</span>
                  </div>
                </button>
              ))}

              {filteredSnippets.length === 0 && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'hsl(var(--muted-fg))', fontSize: '0.8rem' }}>
                  No snippets matching filters.
                </div>
              )}
            </div>
          </div>

          {/* Right Preview Viewer */}
          <div className="snippets-viewer">
            {selectedSnippet ? (
              <>
                <div className="viewer-header">
                  <div>
                    <h2 className="viewer-title">{selectedSnippet.title}</h2>
                    {selectedSnippet.description && (
                      <p className="viewer-desc">{selectedSnippet.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-low" style={{ color: 'hsl(var(--primary))', backgroundColor: 'hsl(var(--primary-glow))' }}>
                        {selectedSnippet.language}
                      </span>
                      {selectedSnippet.tags.map((tag, i) => (
                        <span key={i} className="badge badge-medium" style={{ color: 'hsl(var(--muted-fg))', backgroundColor: 'hsl(var(--bg-input))' }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-secondary" onClick={handleCopy}>
                      {copied ? 'Copied! ✓' : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                          Copy
                        </>
                      )}
                    </button>
                    <button 
                      className="btn btn-danger" 
                      onClick={() => handleDelete(selectedSnippet.id)}
                      style={{ padding: '0.5rem 0.75rem' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="viewer-code-container">
                  <pre style={{ margin: 0 }}>
                    <code 
                      className="viewer-code"
                      dangerouslySetInnerHTML={{
                        __html: highlightCode(selectedSnippet.code, selectedSnippet.language)
                      }}
                    />
                  </pre>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '4rem' }}>
                <span style={{ fontSize: '2.5rem' }}>💻</span>
                <p style={{ color: 'hsl(var(--muted))', marginTop: '1rem', fontSize: '0.9rem' }}>
                  Select or save a code snippet to view the playground editor.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CREATE SNIPPET DIALOG MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-card" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1.5rem' }}>Save Modular Snippet</h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Snippet Title</label>
                <input
                  type="text"
                  className="input-field"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Fetch API helper, debounce hook..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Short Description</label>
                <input
                  type="text"
                  className="input-field"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Explain what this code block accomplishes..."
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Language Syntax</label>
                  <select
                    className="input-field"
                    value={formLang}
                    onChange={(e) => setFormLang(e.target.value)}
                  >
                    <option value="typescript">TypeScript</option>
                    <option value="javascript">JavaScript</option>
                    <option value="css">CSS stylesheet</option>
                    <option value="json">JSON config</option>
                    <option value="html">HTML structure</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="e.g. react, helper, style"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Source Code Block</label>
                <textarea
                  className="input-field"
                  style={{ minHeight: '180px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="paste your function code here..."
                  required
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
                  Save Snippet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
