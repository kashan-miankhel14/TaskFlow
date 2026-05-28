import express from 'express';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import passport from 'passport';
import pgSession from 'connect-pg-simple';
import { fileURLToPath } from 'url';
import path from 'path';

import sequelize from './config/db.js';
import authRoutes from './routes/auth.js';
import teamsRoutes from './routes/teams.js';
import tasksRoutes from './routes/tasks.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration (allow credentials, match development Vite server port)
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure session store
let sessionStore;
if (process.env.DATABASE_URL) {
  console.log('Storing sessions in PostgreSQL database...');
  const PgSessionStore = pgSession(session);
  sessionStore = new PgSessionStore({
    conString: process.env.DATABASE_URL,
    tableName: 'session',
    createTableIfMissing: true // Automatically creates 'session' table if missing
  });
} else {
  console.log('Using memory store for sessions in development...');
  sessionStore = new session.MemoryStore();
}

// Session middleware configuration
app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || 'taskflow-super-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // Prevent client-side JS access
      secure: process.env.NODE_ENV === 'production', // Cookie over HTTPS only in production
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
    }
  })
);

// Initialize Passport and Session serialization
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamsRoutes);
app.use('/api/tasks', tasksRoutes);

// Serve frontend static files in production
if (process.env.NODE_ENV === 'production') {
  const frontendDistPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendDistPath));
  
  // Serve index.html for all non-API routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Health check / Root for development
  app.get('/', (req, res) => {
    res.json({ message: 'TaskFlow API Server is running successfully.' });
  });
}

// Start listening and sync database models
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    
    // Synchronize models structure with DB
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized successfully.');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

startServer();
