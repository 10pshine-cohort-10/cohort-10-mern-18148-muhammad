const { Router } = require('express');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const userController = require('../controllers/user.controller');
const { updateProfileSchema } = require('../validators/user.validator');

const router = Router();

router.use(authenticate);
router.get('/me/stats', asyncHandler(userController.stats));
router.put('/me', validate(updateProfileSchema), asyncHandler(userController.update));

module.exports = router;
