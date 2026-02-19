const router = require('express').Router();
const { publicLimiter } = require('../middleware/rateLimiter');
const ctrl = require('../controllers/public.controller');

router.use(publicLimiter);

router.get('/batches/:publicToken', ctrl.getPublicBatch);
router.get('/batches/:publicToken/documents', ctrl.getPublicDocuments);
router.get('/batches/:publicToken/explain', ctrl.getPublicExplanation);
router.post('/scan-event', ctrl.recordScan);

module.exports = router;
