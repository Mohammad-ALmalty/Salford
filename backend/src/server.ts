import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db';
import courseRoutes from './routes/course.routes';
import userRoutes from './routes/user.routes';
import scheduleRoutes from './routes/schedule.routes';
import chatRoutes from './routes/chat.routes';
import notificationRoutes from './routes/notification.routes';
import categoryRoutes from './routes/category.routes';
import orderRoutes from './routes/order.routes';
import configRoutes from './routes/config.routes';
import uploadRoutes, { UPLOADS_DIR } from './routes/upload.routes';
import { isAdmin, isAdminProtected, isUserProtected, verifyToken } from './middleware/auth';

// تهيئة الإعدادات
dotenv.config();
const app: Application = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// الاتصال بقاعدة البيانات
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// تعريف المسارات (Routes)
app.use('/api/courses', courseRoutes);
app.use('/api/users', userRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/config', configRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '30d', immutable: true }));

// Socket.io Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_chat', async (userId) => {
    if (isUserProtected()) {
      const identity = await verifyToken(socket.handshake.auth?.token);
      if (!identity || (identity.uid !== userId && !isAdmin(identity))) return;
    }
    socket.join(userId);
    console.log(`User ${userId} joined their chat room`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

// إتاحة io في الـ routes
app.set('io', io);

// Health Check
app.get('/', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Backend API with WebSockets is running' });
});

// تشغيل السيرفر
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  if (!isAdminProtected()) console.warn('⚠️  ADMIN_EMAILS is not set: dashboard endpoints are open to anyone.');
  if (!isUserProtected()) console.warn('⚠️  REQUIRE_AUTH is not true: user endpoints do not verify identity.');
});