import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

const NotesApp = () => {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking...');

  const titleInputRef = useRef(null);

  // Check backend connection on startup
  useEffect(() => {
    checkBackendConnection();
    fetchNotes();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const response = await api.get('/health');
      setBackendStatus('connected');
      console.log('✅ Backend connection successful:', response.data);
    } catch (err) {
      setBackendStatus('disconnected');
      console.error('❌ Backend connection failed:', err.message);
      setError('Cannot connect to backend server. Make sure backend is running on http://localhost:5000');
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('📡 Fetching notes from backend...');
      
      const response = await api.get('/api/notes');
      console.log('✅ Notes fetched successfully:', response.data.length, 'notes');
      setNotes(response.data);
    } catch (err) {
      console.error('❌ Failed to fetch notes:', err.message);
      setError(`Failed to fetch notes: ${err.message}. Check if backend is running.`);
      
      // Fallback to localStorage
      const backup = localStorage.getItem('notes_backup');
      if (backup) {
        console.log('📂 Using localStorage backup');
        setNotes(JSON.parse(backup));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    try {
      if (editingId) {
        // Update existing note
        console.log('🔄 Updating note:', editingId);
        const response = await api.put(`/api/notes/${editingId}`, {
          title,
          content
        });
        setNotes(notes.map(note => 
          note._id === editingId ? response.data : note
        ));
        setSuccess('Note updated successfully!');
        console.log('✅ Note updated:', response.data);
      } else {
        // Create new note
        console.log('➕ Creating new note');
        const response = await api.post('/api/notes', {
          title,
          content
        });
        setNotes([response.data, ...notes]);
        setSuccess('Note added successfully!');
        console.log('✅ Note created:', response.data);
      }

      // Reset form
      setTitle('');
      setContent('');
      setEditingId(null);
      titleInputRef.current.focus();
    } catch (err) {
      console.error('❌ Save failed:', err.message);
      setError(`Failed to save note: ${err.message}`);
    }
  };

  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note._id);
    titleInputRef.current.focus();
    console.log('✏️ Editing note:', note._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      console.log('🗑️ Deleting note:', id);
      await api.delete(`/api/notes/${id}`);
      setNotes(notes.filter(note => note._id !== id));
      setSuccess('Note deleted successfully!');
      console.log('✅ Note deleted:', id);
      
      if (editingId === id) {
        setTitle('');
        setContent('');
        setEditingId(null);
      }
    } catch (err) {
      console.error('❌ Delete failed:', err.message);
      setError(`Failed to delete note: ${err.message}`);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
    titleInputRef.current.focus();
    console.log('❌ Edit cancelled');
  };

  const handleRetry = () => {
    setError('');
    checkBackendConnection();
    fetchNotes();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="notes-container">
      <div className="status-bar">
        <div className={`backend-status ${backendStatus}`}>
          Backend: {backendStatus}
          {backendStatus === 'disconnected' && (
            <button onClick={handleRetry} className="retry-btn">
              🔄 Retry
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="note-form">
        <h3>{editingId ? '✏️ Edit Note' : '➕ Add New Note'}</h3>
        
        {error && (
          <div className="error">
            <strong>Error:</strong> {error}
            <button onClick={handleRetry} className="retry-btn-small">
              Retry Connection
            </button>
          </div>
        )}
        
        {success && <div className="success">{success}</div>}
        
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            ref={titleInputRef}
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter note title"
            maxLength={100}
            autoFocus
          />
        </div>

        <div className="form-group">
          <label htmlFor="content">Content</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Enter your note content..."
            maxLength={1000}
          />
        </div>

        <div className="button-group">
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={!title.trim() || !content.trim()}
          >
            {editingId ? '💾 Update Note' : '📝 Add Note'}
          </button>
          
          {editingId && (
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={handleCancel}
            >
              ❌ Cancel
            </button>
          )}
        </div>
      </form>

      <div className="notes-list">
        <div className="notes-header">
          <h3>📋 Your Notes ({notes.length})</h3>
          <button onClick={fetchNotes} className="btn-refresh" disabled={loading}>
            {loading ? '🔄 Loading...' : '🔄 Refresh'}
          </button>
        </div>
        
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading notes from server...</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <h3>📭 No notes yet</h3>
            <p>Start by adding your first note above!</p>
            {backendStatus === 'disconnected' && (
              <p className="warning">
                ⚠️ Working in offline mode. Notes saved locally.
              </p>
            )}
          </div>
        ) : (
          notes.map((note) => (
            <div key={note._id} className="note-item">
              <h3>{note.title}</h3>
              <div className="note-date">
                📅 Last updated: {formatDate(note.updatedAt)}
              </div>
              <p>{note.content}</p>
              <div className="note-actions">
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => handleEdit(note)}
                >
                  ✏️ Edit
                </button>
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(note._id)}
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesApp;