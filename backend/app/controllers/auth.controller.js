const Reader = require('../../models/reader.model');
const Staff = require('../../models/staff.model'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/api-error');

exports.register = async (req, res, next) => {
  try {
    const { email, password, hoLot, ten } = req.body;
    if (!email || !password) throw new ApiError(400, 'Email và mật khẩu là bắt buộc');
    const existing = await Reader.findOne({ email });
    if (existing) throw new ApiError(400, 'Email đã tồn tại');
    const hash = await bcrypt.hash(password, 10);
    const reader = await Reader.create({ email, passwordHash: hash, hoLot, ten });
    res.json({ id: reader._id, email: reader.email });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    let user = null;
    let modelType = null;

   
    user = await Staff.findOne({ email });
    if (user) {
        modelType = 'admin'; 
    } else {
      
        user = await Reader.findOne({ email });
        modelType = 'reader';
    }

    if (!user) throw new ApiError(400, 'Sai email hoặc mật khẩu');


    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if (!ok) throw new ApiError(400, 'Sai email hoặc mật khẩu');


    const tokenPayload = { 
        id: user._id, 
   
        role: user.role || modelType, 
        type: modelType 
    };

    const token = jwt.sign(tokenPayload, config.jwtSecret, { expiresIn: '7d' });
    
   
    const userObject = user.toObject();
    delete userObject.passwordHash;

   
    userObject.type = modelType; 

    res.json({ token, user: userObject });
  } catch (err) { next(err); }
};