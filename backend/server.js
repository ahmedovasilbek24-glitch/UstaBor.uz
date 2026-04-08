require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET','POST'] }
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/masters', require('./routes/masters'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/subscription', require('./routes/subscription'));
app.get('/api/health', (req, res) => res.json({ status: 'OK', version: '3.0' }));

// Socket.io
const Message = require('./models/Message');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error("Token yo'q"));
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = await User.findById(decoded.id);
    next();
  } catch { next(new Error('Token yaroqsiz')); }
});

io.on('connection', (socket) => {
  console.log(`🔌 ${socket.user?.name} ulandi`);
  socket.on('join_order', (orderId) => socket.join(`order_${orderId}`));
  socket.on('send_message', async ({ orderId, text }) => {
    try {
      const msg = await Message.create({ orderId, sender: socket.user._id, senderName: socket.user.name, senderRole: socket.user.role, text });
      io.to(`order_${orderId}`).emit('new_message', msg);
    } catch (err) { console.error(err); }
  });
  socket.on('disconnect', () => console.log(`❌ ${socket.user?.name} uzildi`));
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ustabor')
  .then(() => {
    console.log('✅ MongoDB ga ulandi');
    httpServer.listen(PORT, () => console.log(`🚀 Server http://localhost:${PORT}`));
  })
  .catch(err => { console.error('❌', err.message); process.exit(1); });
