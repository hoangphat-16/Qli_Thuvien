const express = require('express');
const cors = require('cors');
const ApiError = require('./app/utils/api-error');

const app = express();
const corsOptions = {
  origin: ['http://localhost:5173', 'http://localhost:5174'],
};
app.use(cors(corsOptions));

app.use(express.json());

// Thêm dòng này để cấp quyền truy cập file ảnh
app.use('/uploads', express.static('uploads')); 

app.use('/api/auth', require('./app/routers/auth.router'));
app.use('/api/books', require('./app/routers/book.router'));
app.use('/api/loans', require('./app/routers/loan.router'));
app.use('/api/publishers', require('./app/routers/publisher.router'));

app.use((req, res, next) => {
  next(new ApiError(404, 'Not found'));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

module.exports = app;