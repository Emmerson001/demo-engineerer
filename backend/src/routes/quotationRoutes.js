const express = require('express');
const router = express.Router();
const quotationController = require('../controllers/quotationController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', authenticateToken, quotationController.getQuotations);
router.get('/:id', authenticateToken, quotationController.getQuotationById);
router.post('/', authenticateToken, requireRole('admin'), quotationController.createQuotation);
router.put('/:id/respond', authenticateToken, quotationController.respondQuotation);

module.exports = router;
