const { Router } = require('express');
const settingsController = require('../controllers/settingsController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/', settingsController.getAll);
router.put('/', settingsController.update);

module.exports = router;