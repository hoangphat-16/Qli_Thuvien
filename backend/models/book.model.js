const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  maSach: { type: String, unique: true, required: true },
  tenSach: { type: String, required: true },
  donGia: Number,
  soQuyen: { type: Number, default: 0 },
  available: { type: Number, default: 0 },
  namXuatBan: Number,
  tacGia: String,
  hinhAnh: String, 
  publisher: { type: mongoose.Schema.Types.ObjectId, ref: 'Publisher' }
}, { timestamps: true });

BookSchema.index({ tenSach: 'text', tacGia: 'text', maSach: 'text' });

module.exports = mongoose.model('Book', BookSchema);