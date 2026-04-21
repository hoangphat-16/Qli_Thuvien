const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/publisher.controller');
const auth = require('../middleware/auth.middleware');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

router.post('/', auth.verifyToken, auth.isAdmin, ctrl.create);
router.put('/:id', auth.verifyToken, auth.isAdmin, ctrl.update);
router.delete('/:id', auth.verifyToken, auth.isAdmin, ctrl.remove);

module.exports = router;