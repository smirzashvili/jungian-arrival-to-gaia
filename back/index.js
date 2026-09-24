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

const app = express()

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "https://demo-melodymatch.onrender.com"], // React frontend
    credentials: true
  } 
});

const limiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 500,
    message: "Too many requests from this IP, please try again later"
})
app.use(limiter)

app.use(cors({
    origin: ["http://localhost:5173", "https://demo-melodymatch.onrender.com"],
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

// app.use('/api/todos', auth, TodosRouter)
// app.use('/api/users', UsersRouter)

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// app.use(express.static(path.join(__dirname, 'dist')));

// app.get('/*', (req, res) => {
//   res.sendFile(path.join(__dirname, 'dist', 'index.html'));
// });

// initializeSocket(io); 

async function startServer() {
    try {
      await pool.query('SELECT 1');

      console.log('Database connected!');

      const PORT = process.env.PORT || 3001;

      server.listen(PORT, () => {
          console.log(`Server has started on port ${PORT}`);
      });
    } catch (error) {
      console.error('Database connection failed:', error);
      process.exit(1);
    }
}

startServer();