require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const passport = require('passport');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const session = require('express-session');

// Passport Config
require('./config/passport');
const { setSocket } = require('./services/socket');

const authRoutes = require('./routes/authRoutes');
const blockRoutes = require('./routes/blockRoutes');
const usersRoutes = require('./routes/usersRoutes');
const activityRoutes = require('./routes/activityRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { seedInitialData } = require('./utils/seedData');

const app = express();
const server = http.createServer(app);

const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175'
].filter(Boolean));

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin) || /^http:\/\/localhost:517\d+$/.test(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
};

// Socket.io Setup
const io = new Server(server, {
  cors: corsOptions,
});

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  socket.on('join_user_room', (userId) => {
    socket.join(userId);
  });
});

setSocket(io);

app.set('io', io);

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || 'layoutsync_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  }
}));
app.use(passport.initialize());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/blocks', blockRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Database Connection & Server Start
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/layoutsync';
const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/layoutsync';
const PORT = process.env.PORT || 5000;

const connectDatabase = async () => {
  try {
    return await mongoose.connect(MONGO_URI);
  } catch (primaryError) {
    if (MONGO_URI !== LOCAL_MONGO_URI) {
      console.warn('⚠️ MongoDB primary connection failed:', primaryError.message);
      console.warn(`Trying local fallback database at ${LOCAL_MONGO_URI}`);
      return await mongoose.connect(LOCAL_MONGO_URI);
    }
    throw primaryError;
  }
};

connectDatabase()
  .then(() => {
    console.log('✅ MongoDB connected');
    return seedInitialData();
  })
  .then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 Socket.io ready`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
