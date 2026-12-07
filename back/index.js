import 'dotenv/config';
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit'
import helmet from "helmet";
import compression from 'compression';
import { Server } from 'socket.io';
import http from 'http';
// import initializeSocket from './socket/socket.js';
import { pool } from './db/index.js';
import JourneysRouter from './routes/journeys.route.js';
import SessionsRouter from './routes/sessions.route.js';
import CoinsRouter from './routes/coins.route.js';
import RoleAuthRouter from './routes/roleauth.route.js';
import initializeSocket from './socket/socket.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticateSocket } from './socket/socketAuth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express()

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3001',
  'http://192.168.0.100:5173',
  'http://192.168.0.100:3001',
  'https://jungian-arrival-to-gaia.onrender.com',
  'https://heroinequestapp.jungiancoachingschool.com',
];

const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 10 * 1024 * 1024,
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
io.use(authenticateSocket);
app.set('io', io);

const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 500,
    message: "Too many requests from this IP, please try again later"
})
app.use(limiter)

app.use(cors({
  origin: allowedOrigins,    
  credentials: true 
}));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'", "*"],
      mediaSrc: ["'self'", "*"],
      imgSrc: ["'self'", "*", "data:"],
      connectSrc: ["'self'", "*"],
      scriptSrc: ["'self'", "*"],
    } 
  }
}));
app.use(express.json())
app.use(cookieParser());
app.use(compression())

app.use('/static', express.static(path.join(__dirname, '/build/static')));
app.use(express.static(path.join(__dirname, '/build/static')));
app.use(express.static(path.join(__dirname, '/build/static/css')));
app.use(express.static(path.join(__dirname, '/build/static/js')));

app.use('/api/auth', RoleAuthRouter);
app.use('/api/journeys', JourneysRouter);
app.use('/api/sessions', SessionsRouter)
app.use('/api/coins', CoinsRouter);

// app.use('/api/users', UsersRouter)

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// app.use(express.static(path.join(__dirname, 'build')));

// app.get('/*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'build', 'index.html'));
// });

initializeSocket(io);

const buildPath = path.join(__dirname, 'build');

app.use(express.static(buildPath));

app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
});

async function startServer() {
    try {
      await pool.query('SELECT 1');

      console.log('Database connected!');

      const PORT = process.env.PORT || 3001;

      server.listen(PORT, '0.0.0.0', () => {
          console.log(`Server has started on port ${PORT}`);
      });
    } catch (error) {
      console.error('Database connection failed:', error);
      process.exit(1);
    }
}

startServer();