const Publisher = require('../../models/publisher.model');
const ApiError = require('../utils/api-error');

exports.getAll = async (req, res, next) => {
  try {
    const publishers = await Publisher.find();
    res.json(publishers);
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const p = await Publisher.findById(req.params.id);
    if (!p) throw new ApiError(404, 'Publisher not found');
    res.json(p);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.maNXB || !data.tenNXB) throw new ApiError(400, 'MaNXB and TenNXB are required');
    const existing = await Publisher.findOne({ maNXB: data.maNXB });
    if (existing) throw new ApiError(400, 'MaNXB already exists');
    const p = await Publisher.create(data);
    res.json(p);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const p = await Publisher.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!p) throw new ApiError(404, 'Publisher not found');
    res.json(p);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await Publisher.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (err) { next(err); }
};