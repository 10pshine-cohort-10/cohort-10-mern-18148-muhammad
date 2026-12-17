const { Router } = require('express');
const authRoutes = require('./auth.routes');
const healthRoutes = require('./health.routes');
const noteRoutes = require('./note.routes');
const userRoutes = require('./user.routes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/notes', noteRoutes);
router.use('/users', userRoutes);

module.exports = router;
