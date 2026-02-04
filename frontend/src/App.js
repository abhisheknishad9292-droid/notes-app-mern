import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [backendConnected, setBackendConnected] = useState(false);

  const titleRef = useRef(null);

  // Load notes from localStorage on start
  useEffect(() => {
    const savedNotes = localStorage.getItem('notes_app_data');
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
    checkBackend();
  }, []);

  // Check backend connection
  const checkBackend = async () => {
    try {
      const response = await fetch('http://localhost:5001/health');
      if (response.ok) {
        setBackendConnected(true);
        setError('');
        fetchNotes();
      } else {
        setBackendConnected(false);
      }
    } catch (err) {
      setBackendConnected(false);
      if (notes.length === 0) {
        setError('Backend server not found. Working in offline mode.');
      }
    }
  };

  // Fetch notes from backend
  const fetchNotes = async () => {
    if (!backendConnected) return;

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5001/api/notes');
      const data = await response.json();
      setNotes(data);
      localStorage.setItem('notes_app_data', JSON.stringify(data));
      setError('');
    } catch (err) {
      const backup = localStorage.getItem('notes_app_data');
      if (backup) {
        setNotes(JSON.parse(backup));
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required');
      return;
    }

    const noteData = { title, content };
    const tempId = Date.now().toString();

    try {
      if (backendConnected) {
        // Save to backend
        const url = editingId 
          ? `http://localhost:5001/api/notes/${editingId}`
          : 'http://localhost:5001/api/notes';
        
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(noteData)
        });
        
        const savedNote = await response.json();
        
        // Update notes
        if (editingId) {
          setNotes(notes.map(note => 
            note._id === editingId ? savedNote : note
          ));
          setSuccess('Note updated!');
        } else {
          setNotes([savedNote, ...notes]);
          setSuccess('Note added!');
        }
        
        // Update localStorage
        localStorage.setItem('notes_app_data', JSON.stringify(
          editingId 
            ? notes.map(note => note._id === editingId ? savedNote : note)
            : [savedNote, ...notes]
        ));
      } else {
        // Save locally
        const localNote = {
          _id: editingId || `temp_${tempId}`,
          title,
          content,
          createdAt: new Date(),
          updatedAt: new Date(),
          localOnly: true
        };

        if (editingId) {
          setNotes(notes.map(note => 
            note._id === editingId ? localNote : note
          ));
          setSuccess('Note updated (offline)');
        } else {
          setNotes([localNote, ...notes]);
          setSuccess('Note added (offline)');
        }

        localStorage.setItem('notes_app_data', JSON.stringify(
          editingId 
            ? notes.map(note => note._id === editingId ? localNote : note)
            : [localNote, ...notes]
        ));
      }

      // Reset form
      setTitle('');
      setContent('');
      setEditingId(null);
      if (titleRef.current) {
        titleRef.current.focus();
      }

      // Clear messages
      setTimeout(() => {
        setSuccess('');
        setError('');
      }, 3000);

    } catch (err) {
      // Save locally anyway
      const localNote = {
        _id: editingId || `temp_${tempId}`,
        title,
        content,
        createdAt: new Date(),
        updatedAt: new Date(),
        localOnly: true
      };

      if (editingId) {
        setNotes(notes.map(note => 
          note._id === editingId ? localNote : note
        ));
      } else {
        setNotes([localNote, ...notes]);
      }

      localStorage.setItem('notes_app_data', JSON.stringify(
        editingId 
          ? notes.map(note => note._id === editingId ? localNote : note)
          : [localNote, ...notes]
      ));

      setSuccess('Note saved locally');
      setError('Backend error, saved locally');
    }
  };

  // Handle edit
  const handleEdit = (note) => {
    setTitle(note.title);
    setContent(note.content);
    setEditingId(note._id);
    if (titleRef.current) {
      titleRef.current.focus();
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this note?')) {
      return;
    }

    try {
      if (backendConnected && !id.startsWith('temp_')) {
        await fetch(`http://localhost:5001/api/notes/${id}`, {
          method: 'DELETE'
        });
      }

      const updatedNotes = notes.filter(note => note._id !== id);
      setNotes(updatedNotes);
      localStorage.setItem('notes_app_data', JSON.stringify(updatedNotes));
      setSuccess('Note deleted');

      if (editingId === id) {
        setTitle('');
        setContent('');
        setEditingId(null);
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const updatedNotes = notes.filter(note => note._id !== id);
      setNotes(updatedNotes);
      localStorage.setItem('notes_app_data', JSON.stringify(updatedNotes));
      setSuccess('Note deleted locally');
    }
  };

  // Handle cancel
  const handleCancel = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>📝 Notes App</h1>
        <p>Your Personal Note-taking Application</p>
        
        <div className="connection-status">
          <div className={`status ${backendConnected ? 'online' : 'offline'}`}>
            <span className="status-dot"></span>
            {backendConnected ? '✅ Online' : '❌ Offline'}
          </div>
          <button onClick={checkBackend} className="btn-test">
            Test Connection
          </button>
        </div>
      </header>

      <main className="main-content">
        {error && (
          <div className="alert error">
            {error}
            <button onClick={() => setError('')} className="close-btn">×</button>
          </div>
        )}
        
        {success && (
          <div className="alert success">
            {success}
            <button onClick={() => setSuccess('')} className="close-btn">×</button>
          </div>
        )}

        <div className="content-grid">
          <div className="form-section">
            <h2>{editingId ? '✏️ Edit Note' : '➕ Add New Note'}</h2>
            
            <form onSubmit={handleSubmit} className="note-form">
              <div className="form-group">
                <input
                  ref={titleRef}
                  type="text"
                  placeholder="Note Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="form-input"
                  required
                />
              </div>
              
              <div className="form-group">
                <textarea
                  placeholder="Note Content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="form-textarea"
                  rows="4"
                  required
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update Note' : 'Add Note'}
                </button>
                
                {editingId && (
                  <button 
                    type="button" 
                    onClick={handleCancel}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                )}
                
                <button 
                  type="button" 
                  onClick={fetchNotes}
                  className="btn btn-refresh"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Refresh'}
                </button>
              </div>
            </form>
          </div>

          <div className="notes-section">
            <div className="notes-header">
              <h2>📋 Your Notes ({notes.length})</h2>
              <div className="notes-info">
                <span className="mode">
                  {backendConnected ? 'Connected to backend' : 'Offline mode'}
                </span>
              </div>
            </div>
            
            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading notes...</p>
              </div>
            ) : notes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No notes yet</h3>
                <p>Start by adding your first note!</p>
              </div>
            ) : (
              <div className="notes-grid">
                {notes.map((note) => (
                  <div key={note._id} className="note-card">
                    {note.localOnly && (
                      <div className="local-badge">📱 Local</div>
                    )}
                    
                    <div className="note-header">
                      <h3>{note.title}</h3>
                      <span className="note-date">
                        {formatDate(note.updatedAt || note.createdAt)}
                      </span>
                    </div>
                    
                    <div className="note-content">
                      <p>{note.content}</p>
                    </div>
                    
                    <div className="note-actions">
                      <button onClick={() => handleEdit(note)} className="btn-edit">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(note._id)} className="btn-delete">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;