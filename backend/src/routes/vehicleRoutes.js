const { Router } = require('express');
const vehicleController = require('../controllers/vehicleController');
const { authMiddleware } = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', vehicleController.list);
router.get('/:id', vehicleController.getById);
router.post('/', vehicleController.create);
router.put('/:id', vehicleController.update);
router.delete('/:id', vehicleController.delete);
router.get('/:id/movements', vehicleController.getMovements);
router.post('/:id/movements', vehicleController.addMovement);
router.get('/:id/history', vehicleController.getHistory);


router.get('/:id/services', vehicleController.listServices);
router.post('/:id/services', vehicleController.addService);
router.put('/:id/services/:serviceId', vehicleController.updateService);
router.delete('/:id/services/:serviceId', vehicleController.deleteService);
router.post('/:id/finalize-services', vehicleController.finalizeServices);

module.exports = router;