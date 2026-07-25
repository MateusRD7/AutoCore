const { Router } = require('express');
const saleController = require('../controllers/saleController');
const { authMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', saleController.list);
router.get('/dashboard', saleController.dashboard);
router.get('/sale-id/:saleId', saleController.getBySaleId);
router.get('/:id', saleController.getById);
router.post('/', saleController.create);
router.post('/:id/cancel', saleController.cancel);

module.exports = router;