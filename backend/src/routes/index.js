const { Router } = require('express');

const router = Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./authRoutes'));
router.use('/products', require('./productRoutes'));
router.use('/sales', require('./saleRoutes'));
router.use('/services', require('./serviceRoutes'));
router.use('/vehicles', require('./vehicleRoutes'));
router.use('/settings', require('./settingsRoutes'));
router.use('/reports', require('./reportRoutes'));

module.exports = router;