const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const { signupSchema, loginSchema } = require('../validators/auth.validator');

/**
 * @typedef {import('express').Router} ExpressRouter
 */

/**
 * @typedef {import('express').RequestHandler} RequestMiddleware
 */

/**
 * @typedef {import('express').RequestHandler} ControllerHandler
 */

/** @type {ExpressRouter} */
const router = Router();

/** @type {RequestMiddleware} */
const signupValidation = validate(signupSchema);

/** @type {RequestMiddleware} */
const loginValidation = validate(loginSchema);

/** @type {RequestMiddleware} */
const authentication = authenticate;

/** @type {RequestMiddleware} */
const handleAsync = asyncHandler;

/**
 * @type {ControllerHandler}
 */
const signupController = authController.signup;

/**
 * @type {ControllerHandler}
 */
const loginController = authController.login;

/**
 * @type {ControllerHandler}
 */
const refreshController = authController.refresh;

/**
 * @type {ControllerHandler}
 */
const logoutController = authController.logout;

/**
 * @type {ControllerHandler}
 */
const meController = authController.me;

router.post('/signup', signupValidation, handleAsync(signupController));
router.post('/login', loginValidation, handleAsync(loginController));
router.post('/refresh', handleAsync(refreshController));
router.post('/logout', authentication, handleAsync(logoutController));
router.get('/me', authentication, handleAsync(meController));

module.exports = router;
