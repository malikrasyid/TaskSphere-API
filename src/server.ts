import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeSocket } from './sockets';
import apiRoutes from './routes';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Standard Express Middleware
app.use(cors());
app.use(express.json());

// Mount the master router with a base '/api' prefix
app.use('/api', apiRoutes);

// Basic Health Check Route
app.get('/', (req, res) => {
  res.send('Task Sphere API & WebSocket Server is running.');
});

// 1. Create the HTTP Server
const server = http.createServer(app);

// 2. Initialize WebSockets (Calling our new isolated module)
const io = initializeSocket(server);

// 3. Start the server
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

// Export 'io' in case you need to trigger socket events from inside Express controllers later
export { io };