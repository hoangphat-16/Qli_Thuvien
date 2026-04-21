const mongoose = require('mongoose');

const LoanItem = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  quantity: { type: Number, required: true, min: 1 }
});

const LoanSchema = new mongoose.Schema({
  reader: { type: mongoose.Schema.Types.ObjectId, ref: 'Reader', required: true },
  items: [LoanItem],
  status: { type: String, enum: ['pending','approved','returned','lost','rejected'], default: 'pending' },
  ngayMuon: { type: Date, default: Date.now },
  ngayDuyet: Date,
  dueDate: Date,
  ngayTra: Date,
  fine: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Loan', LoanSchema);
