const router = require('express').Router();
const { authLimiter } = require('../middleware/rateLimiter');
const authenticate = require('../middleware/auth');
const ctrl = require('../controllers/auth.controller');

router.post('/login', authLimiter, ctrl.login);
router.post('/register', authLimiter, ctrl.register);
router.post('/refresh', ctrl.refresh);
router.get('/me', authenticate, ctrl.me);

module.exports = router;
