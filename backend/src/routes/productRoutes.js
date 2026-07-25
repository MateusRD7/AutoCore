const { Router } = require('express');
const productController = require('../controllers/productController');
const { authMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', productController.list);
router.get('/low-stock', productController.lowStock);
router.get('/:id', productController.getById);
router.post('/', productController.create);
router.put('/:id', productController.update);
router.delete('/:id', productController.delete);

module.exports = router;