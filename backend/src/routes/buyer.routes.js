const router = require('express').Router();
const authenticate = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/buyer.controller');

router.use(authenticate);
router.use(rbac('ADMIN', 'BUYER_ADMIN', 'BUYER_QA', 'BUYER_PROCUREMENT', 'AUDITOR'));

router.get('/batches', ctrl.listBatches);
router.get('/batches/:batchId', ctrl.getBatch);
router.get('/batches/:batchId/audit-pack', ctrl.getAuditPack);
router.post('/batches/:batchId/ai-explain', ctrl.aiExplain);
router.get('/batches/:batchId/messages', ctrl.getMessages);
router.post('/batches/:batchId/messages', ctrl.sendMessage);
router.post('/requests/rfq', ctrl.createRFQ);
router.post('/requests/sample', ctrl.createSampleRequest);

module.exports = router;
