const Book = require('../../models/book.model');
const ApiError = require('../utils/api-error');

exports.getAll = async (req, res, next) => {
  try {
    const { q, publisher } = req.query;
    let condition = {};
    if (q) {
      condition.tenSach = { $regex: new RegExp(q), $options: "i" };
    }

    if (publisher) {
      condition.publisher = publisher;
    }
    const books = await Book.find(condition).populate('publisher');
    
    res.json(books);
  } catch (err) { 
    next(err); 
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const b = await Book.findById(req.params.id).populate('publisher');
    if (!b) throw new ApiError(404, 'Book not found');
    res.json(b);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = req.body;
    if (data.hinhAnh && typeof data.hinhAnh === 'object') {
      delete data.hinhAnh;
    }

    data.available = parseInt(data.soQuyen) || 0;
    if (req.file) {
      data.hinhAnh = `http://localhost:3000/uploads/${req.file.filename}`;
    } 
    else if (data.hinhAnhUrl) {
      data.hinhAnh = data.hinhAnhUrl;
    }
    delete data.hinhAnhUrl;
    const b = await Book.create(data);
    await b.populate('publisher'); 
    res.json(b);
  } catch (err) { 
    next(err); 
  }
};
exports.update = async (req, res, next) => {
  try {
    const data = req.body; 
    if (data.hinhAnh && typeof data.hinhAnh === 'object') {
      delete data.hinhAnh;
    }
    if (data.soQuyen) {
      data.available = parseInt(data.soQuyen);
    }
    if (req.file) {
      data.hinhAnh = `http://localhost:3000/uploads/${req.file.filename}`;
    } 
    else if (data.hinhAnhUrl) {
      data.hinhAnh = data.hinhAnhUrl;
    }
    delete data.hinhAnhUrl;
    const b = await Book.findByIdAndUpdate(req.params.id, data, { new: true }).populate('publisher');
    
    if (!b) throw new ApiError(404, 'Không tìm thấy sách!');
    
    res.json(b);
  } catch (err) { 
    console.error("Lỗi cập nhật sách:", err);
    next(err); 
  }
};
exports.remove = async (req, res, next) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};