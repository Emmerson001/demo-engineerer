const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', serviceController.getAllServices);
router.get('/:id', serviceController.getServiceById);
router.post('/', authenticateToken, requireRole('admin'), serviceController.createService);
router.put('/:id', authenticateToken, requireRole('admin'), serviceController.updateService);
router.delete('/:id', authenticateToken, requireRole('admin'), serviceController.deleteService);

module.exports = router;
