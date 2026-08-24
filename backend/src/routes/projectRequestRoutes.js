const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const projectRequestController = require('../controllers/projectRequestController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.post('/', authenticateToken, upload.array('attachments', 5), projectRequestController.createRequest);
router.get('/', authenticateToken, projectRequestController.getRequests);
router.get('/:id', authenticateToken, projectRequestController.getRequestById);
router.put('/:id/status', authenticateToken, requireRole('admin'), projectRequestController.updateRequestStatus);

module.exports = router;
