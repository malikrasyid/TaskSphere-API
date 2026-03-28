import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { CommentService } from '../services/comment.service';
import { TaskService } from '../services/task.service';
import { TaskStatus } from '../models/types';

interface AuthenticatedSocket extends Socket {
  data: {
    userId?: string;
  };
}

export const initializeSocket = (httpServer: HttpServer): SocketIOServer => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*', // Restrict this in production
      methods: ['GET', 'POST']
    }
  });

  // 1. Socket.io Authentication Middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    const secret = process.env.SUPABASE_JWT_SECRET;

    if (!token || !secret) {
      return next(new Error('Authentication error: Missing token or secret'));
    }

    try {
      const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
      socket.data.userId = decoded.sub; 
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // 2. Connection & Event Listeners
  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.data.userId!;
    console.log(`User ${userId} connected`);

    // --- A. ROOM MANAGEMENT ---
    socket.on('join_project', (projectId: string) => {
      socket.join(`project_${projectId}`);
    });

    socket.on('leave_project', (projectId: string) => {
      socket.leave(`project_${projectId}`);
    });

    // --- B. LIVE KANBAN TRACKING ---
    
    // 1. Drag and Drop Tasks
    socket.on('move_task', async (data: { projectId: string, taskId: string, newStatus: TaskStatus }) => {
      try {
        // Update the database first
        const updatedTask = await TaskService.updateTaskStatus(data.taskId, data.newStatus);
        
        // Broadcast the updated task to everyone else looking at this project board
        socket.to(`project_${data.projectId}`).emit('task_moved', updatedTask);
      } catch (error) {
        // Send the error ONLY back to the user who tried to move the task
        socket.emit('socket_error', { message: 'Failed to move task' });
      }
    });

    // 2. Live Presence (Who is viewing the board?)
    // When a user moves their mouse, broadcast their coordinates to create a "multiplayer" feel
    socket.on('cursor_moved', (data: { projectId: string, x: number, y: number, userFullName: string }) => {
      socket.to(`project_${data.projectId}`).emit('remote_cursor_moved', {
        userId,
        userFullName: data.userFullName,
        x: data.x,
        y: data.y
      });
    });

    // --- C. REAL-TIME COMMENTS ---

    // 1. Post a new comment
    socket.on('send_comment', async (data: { projectId: string, taskId: string, content: string }) => {
      try {
        // Save to PostgreSQL via our Service
        const newComment = await CommentService.addComment(data.taskId, userId, data.content);
        
        // Broadcast the complete comment object to the room
        // We use io.in() to send it to EVERYONE in the room, including the sender, 
        // so their own UI updates confirming it was saved.
        io.in(`project_${data.projectId}`).emit('new_comment_added', newComment);
      } catch (error) {
        socket.emit('socket_error', { message: 'Failed to post comment' });
      }
    });

    // 2. Typing Indicators (e.g., "Malik is typing...")
    socket.on('typing_start', (data: { projectId: string, taskId: string, userFullName: string }) => {
      socket.to(`project_${data.projectId}`).emit('user_is_typing', {
        taskId: data.taskId,
        userId,
        userFullName: data.userFullName
      });
    });

    socket.on('typing_end', (data: { projectId: string, taskId: string }) => {
      socket.to(`project_${data.projectId}`).emit('user_stopped_typing', {
        taskId: data.taskId,
        userId
      });
    });

    // --- D. DISCONNECT ---
    socket.on('disconnect', () => {
      console.log(`User ${userId} disconnected`);
      // Optional: You could emit a "user_went_offline" event here if you track presence globally
    });
  });

  return io;
};