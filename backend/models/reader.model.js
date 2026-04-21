const mongoose = require('mongoose');

const ReaderSchema = new mongoose.Schema({
  maDocGia: { type: String, unique: true, sparse: true },
  hoLot: String,
  ten: String,
  ngaySinh: Date,
  phai: String,
  diaChi: String,
  dienThoai: String,
  email: { type: String, unique: true, required: true },
  passwordHash: String,
  role: { type: String, enum: ['reader', 'admin'], default: 'reader' } 
}, { timestamps: true });

module.exports = mongoose.model('Reader', ReaderSchema);