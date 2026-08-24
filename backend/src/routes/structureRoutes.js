const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'structure-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });
const structureController = require('../controllers/structureController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

router.get('/', structureController.getAllStructures);
router.get('/:id', structureController.getStructureById);
router.post('/', authenticateToken, requireRole('admin'), upload.fields([{ name: 'image_file', maxCount: 1 }, { name: 'gallery_files', maxCount: 10 }]), structureController.createStructure);
router.put('/:id', authenticateToken, requireRole('admin'), upload.fields([{ name: 'image_file', maxCount: 1 }, { name: 'gallery_files', maxCount: 10 }]), structureController.updateStructure);
router.delete('/:id', authenticateToken, requireRole('admin'), structureController.deleteStructure);

module.exports = router;
