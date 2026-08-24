const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', authenticateToken, paymentController.getPayments);
router.post('/', authenticateToken, paymentController.createPayment);
router.put('/:id/verify', authenticateToken, requireRole('admin'), paymentController.verifyPayment);

module.exports = router;
