const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', authenticateToken, projectController.getProjects);
router.get('/:id', authenticateToken, projectController.getProjectById);
router.post('/', authenticateToken, requireRole('admin'), projectController.createProject);
router.put('/:id/progress', authenticateToken, requireRole('admin'), projectController.updateProgress);

module.exports = router;
