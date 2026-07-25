const { Router } = require('express');
const serviceController = require('../controllers/serviceController');
const { authMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', serviceController.list);
router.get('/:id', serviceController.getById);
router.post('/', serviceController.create);
router.put('/:id', serviceController.update);
router.delete('/:id', serviceController.delete);

module.exports = router;