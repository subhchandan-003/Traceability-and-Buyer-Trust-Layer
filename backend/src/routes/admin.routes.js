const router = require('express').Router();
const authenticate = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const ctrl = require('../controllers/admin.controller');
const upload = require('../utils/fileUpload');

router.use(authenticate);
router.use(rbac('ADMIN', 'QA', 'PUBLISHER'));

// Batches
router.get('/batches', ctrl.listBatches);
router.get('/batches/:batchId', ctrl.getBatch);
router.post('/batches', ctrl.createBatch);
router.put('/batches/:batchId', ctrl.updateBatch);
router.post('/batches/:batchId/publish', ctrl.publishBatch);
router.get('/batches/:batchId/documents', ctrl.getDocuments);

// Documents
router.post('/documents/upload', upload.single('file'), ctrl.uploadDocument);
router.post('/documents/:docId/approve', ctrl.approveDocument);

// Access Grants
router.get('/access-grants', ctrl.listAccessGrants);
router.post('/access-grants', ctrl.createAccessGrant);
router.post('/access-grants/:grantId/revoke', ctrl.revokeAccessGrant);

// Audit Logs
router.get('/audit-logs', ctrl.getAuditLogs);

// Analytics
router.get('/analytics', ctrl.getAnalytics);

// Products
router.get('/products', ctrl.listProducts);
router.post('/products', ctrl.createProduct);

// Buyer Requests
router.get('/buyer-requests', ctrl.listBuyerRequests);

module.exports = router;
