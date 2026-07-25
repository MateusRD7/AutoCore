const { Router } = require('express');
const authController = require('../controllers/authController');
const { authMiddleware, adminMiddleware } = require('../middlewares/auth');

const router = Router();

router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/me', authMiddleware, authController.me);
router.get('/', authMiddleware, authController.list);
router.get('/:id', authMiddleware, authController.getById);
router.put('/:id', authMiddleware, authController.update);
router.patch('/:id/password', authMiddleware, authController.changePassword);
router.delete('/:id', authMiddleware, adminMiddleware, authController.delete);

module.exports = router;