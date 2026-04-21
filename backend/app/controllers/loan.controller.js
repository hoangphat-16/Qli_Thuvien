const mongoose = require('mongoose');
const Loan = require('../../models/loan.model');
const Book = require('../../models/book.model');
const config = require('../config');
const ApiError = require('../utils/api-error');


exports.createLoan = async (req, res, next) => {
  try {
    const readerId = req.user.id;
    const items = req.body.items;
    if (!items || items.length === 0) throw new ApiError(400,'Không có sách');

    const agg = await Loan.aggregate([
      { $match: { reader: new mongoose.Types.ObjectId(readerId), status: 'approved' } }, 
      { $unwind: '$items' },
      { $group: { _id: null, total: { $sum: '$items.quantity' } } }
    ]);
    const currently = (agg[0] && agg[0].total) || 0;
    const requested = items.reduce((s,i)=>s+(i.quantity||0),0);
    if (currently + requested > 2) throw new ApiError(400, 'Vượt quá giới hạn 2 quyển');

    for (const it of items) {
      const book = await Book.findOne({ _id: it.book });
      if (!book) throw new ApiError(404,'Book not found');
      if (book.available < it.quantity) throw new ApiError(400, `Không đủ sách ${book.tenSach}`);
    }

    const loan = await Loan.create({ reader: readerId, items, status: 'pending' });
    const io = req.app.get('io');
    if (io) {
      io.emit('new_loan');
    }
    res.json(loan);
  } catch (err) { next(err); }
};

exports.listMine = async (req, res, next) => {
  try {
    const readerId = req.user.id;
    const loans = await Loan.find({ reader: readerId }).populate('items.book').sort({createdAt:-1});
    res.json(loans);
  } catch (err) { next(err); }
};

exports.adminList = async (req, res, next) => {
  try {
    const loans = await Loan.find().populate('reader').populate('items.book').sort({createdAt:-1});
    res.json(loans);
  } catch (err) { next(err); }
};

exports.approve = async (req, res, next) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id }).populate('items.book');
    if (!loan) throw new ApiError(404, 'Loan not found');
    if (loan.status !== 'pending') throw new ApiError(400, 'Loan không ở trạng thái pending');

    for (const it of loan.items) {
      const b = await Book.findOne({ _id: it.book._id });
      if (!b) throw new ApiError(404, 'Book not found');
      if (b.available < it.quantity) throw new ApiError(400, `Không đủ ${b.tenSach}`);
    }

    for (const it of loan.items) {
   
      await Book.findByIdAndUpdate(it.book._id, { $inc: { available: -it.quantity } });
    }

    loan.status = 'approved';
    loan.ngayDuyet = new Date();
    loan.dueDate = new Date(Date.now() + config.loanDueDays * 24 * 3600 * 1000);
    await loan.save();
    const io = req.app.get('io');
    if (io) {
      io.emit('loan_status_updated'); 
    }
    res.json(loan);

  } catch (err) {
 
    next(err);
  }
};

exports.returnLoan = async (req, res, next) => {
 
  try {
    const loan = await Loan.findOne({ _id: req.params.id }).populate('items.book');
    if (!loan) throw new ApiError(404, 'Loan not found');
    if (loan.status !== 'approved') throw new ApiError(400, 'Loan không được approve');

    const now = new Date();
    loan.ngayTra = now;

    let fine = 0;
    if (loan.dueDate && now > loan.dueDate) {
      const daysLate = Math.ceil((now - loan.dueDate) / (24 * 3600 * 1000));
      fine = daysLate * config.finePerDay * loan.items.reduce((s, i) => s + i.quantity, 0);
    }
    loan.fine = fine;
    loan.status = 'returned';


    for (const it of loan.items) {

      await Book.findByIdAndUpdate(it.book._id, { $inc: { available: it.quantity } });
    }

    await loan.save();
    const io = req.app.get('io');
    if (io) {
      io.emit('loan_status_updated'); 
    }
    res.json(loan);
  } catch (err) {

    next(err);
  }
};

exports.markLost = async (req, res, next) => {

  try {
    const loan = await Loan.findOne({ _id: req.params.id }).populate('items.book');
    if (!loan) throw new ApiError(404, 'Loan not found');

    loan.status = 'lost';
    let cost = 0;
    loan.items.forEach(it => {
      cost += ((it.book.donGia || 0) * it.quantity);
    });
    loan.fine = cost;
    await loan.save();
    const io = req.app.get('io');
    if (io) {
      io.emit('loan_status_updated'); 
    }
    res.json(loan);
  } catch (err) { next(err); }
};