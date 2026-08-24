const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/dashboard-stats', authenticateToken, requireRole('admin'), adminController.getDashboardStats);
router.get('/clients', authenticateToken, requireRole('admin'), adminController.getAllClients);
router.put('/clients/:id/toggle-status', authenticateToken, requireRole('admin'), adminController.toggleClientStatus);
router.post('/contact', adminController.submitContactForm);

module.exports = router;
