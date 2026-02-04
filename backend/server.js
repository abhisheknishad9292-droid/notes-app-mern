const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app = express();

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.options('*', cors());
app.use(express.json());

app.use('/api/notes', require('./routes/noteRoutes'));

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'notes-app-backend',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend API is working!',
    status: 'success'
  });
});

app.get('/', (req, res) => {
  res.json({
    message: '📝 Notes App API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      getAllNotes: 'GET /api/notes',
      createNote: 'POST /api/notes',
      updateNote: 'PUT /api/notes/:id',
      deleteNote: 'DELETE /api/notes/:id'
    }
  });
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🚀 BACKEND SERVER STARTED');
  console.log('='.repeat(50));
  console.log(`📡 Port: ${PORT}`);
  console.log(`🔗 URL: http://localhost:${PORT}`);
  console.log(`🌐 Frontend: http://localhost:3000`);
  console.log(`🩺 Health: http://localhost:${PORT}/health`);
  console.log('='.repeat(50));
});