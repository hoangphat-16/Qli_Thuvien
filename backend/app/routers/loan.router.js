const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/loan.controller');
const auth = require('../middleware/auth.middleware');

router.post('/', auth.verifyToken, ctrl.createLoan);
router.get('/mine', auth.verifyToken, ctrl.listMine);

// admin
router.get('/', auth.verifyToken, auth.isAdmin, ctrl.adminList);
router.put('/:id/approve', auth.verifyToken, auth.isAdmin, ctrl.approve);
router.put('/:id/return', auth.verifyToken, auth.isAdmin, ctrl.returnLoan);
router.put('/:id/lost', auth.verifyToken, auth.isAdmin, ctrl.markLost);

module.exports = router;
