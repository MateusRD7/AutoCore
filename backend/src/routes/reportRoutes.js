const { Router } = require('express');
const reportController = require('../controllers/reportController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/export-db', adminMiddleware, reportController.exportDatabase);
router.get('/export-json', adminMiddleware, reportController.exportJSON);

module.exports = router;