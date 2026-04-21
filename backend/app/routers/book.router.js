const express = require('express');
const multer = require('multer'); 
const router = express.Router();
const ctrl = require('../controllers/book.controller');
const auth = require('../middleware/auth.middleware');

// 1. Cấu hình nơi lưu và tên file ảnh
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Lưu vào thư mục uploads
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname); // Tên file không trùng lặp
  }
});
const upload = multer({ storage: storage });

// 2. Các route công khai
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

// 3. Các route dành cho Admin (Cần Token và Quyền Admin)
// LƯU Ý: Phải chèn upload.single('hinhAnh') TRƯỚC ctrl.create và ctrl.update
router.post('/', 
  auth.verifyToken, 
  auth.isAdmin, 
  upload.single('hinhAnh'), // <--- ĐÂY LÀ PHẦN BỊ THIẾU
  ctrl.create
);

router.put('/:id', 
  auth.verifyToken, 
  auth.isAdmin, 
  upload.single('hinhAnh'), // <--- ĐÂY LÀ PHẦN BỊ THIẾU
  ctrl.update
);

router.delete('/:id', 
  auth.verifyToken, 
  auth.isAdmin, 
  ctrl.remove
);

module.exports = router;