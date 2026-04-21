const app = require('./app');
const db = require('./app/utils/mongodb.util');
const config = require('./app/config');
const http = require('http'); 
const { Server } = require('socket.io'); 
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:5174']
  }
});

app.set('io', io);

io.on('connection', (socket) => {
  console.log('Có một client vừa kết nối Socket:', socket.id);
});

db.connect().then(() => {
  server.listen(config.port, () => console.log(`Server running on port ${config.port}`));
}).catch(err => {
  console.error('DB connect error', err);
});