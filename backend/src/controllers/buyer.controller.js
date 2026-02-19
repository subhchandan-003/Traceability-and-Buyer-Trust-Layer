const Batch = require('../models/Batch');
const Document = require('../models/Document');
const AccessGrant = require('../models/AccessGrant');
const BuyerRequest = require('../models/BuyerRequest');
const Message = require('../models/Message');
const auditService = require('../services/audit.service');
const aiService = require('../services/ai.service');
const documentService = require('../services/document.service');

const listBatches = async (req, res) => {
  try {
    const userRole = req.user.role;
    const orgId = req.user.orgId?._id;

    // ADMIN users can see all published batches
    if (userRole === 'ADMIN') {
      const batches = await Batch.find({ status: { $in: ['published', 'ready'] } })
        .populate('productId', 'name sku image')
        .sort({ createdAt: -1 });
      return res.json({ batches });
    }

    const grants = await AccessGrant.find({
      buyerOrgId: orgId,
      revoked: false,
      expiresAt: { $gt: new Date() },
    });

    const batchIds = grants.map((g) => g.batchId);
    const batches = await Batch.find({ _id: { $in: batchIds } })
      .populate('productId', 'name sku image')
      .sort({ createdAt: -1 });

    res.json({ batches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBatch = async (req, res) => {
  try {
    const { batchId } = req.params;
    const userRole = req.user.role;
    const orgId = req.user.orgId?._id;

    // ADMIN users bypass access grant check
    if (userRole !== 'ADMIN') {
      const grant = await AccessGrant.findOne({
        buyerOrgId: orgId,
        batchId,
        revoked: false,
        expiresAt: { $gt: new Date() },
      });
      if (!grant) {
        return res.status(403).json({ error: 'Access not granted for this batch' });
      }
    }

    const batch = await Batch.findById(batchId)
      .populate('productId')
      .populate('latestPublishedVersionId');

    const documents = await Document.find({ batchId, status: 'approved' });

    await auditService.log({
      actorUserId: req.user._id,
      actorOrgId: orgId,
      entityType: 'batch',
      entityId: batchId,
      action: 'viewed',
    });

    res.json({ batch, documents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAuditPack = async (req, res) => {
  try {
    const { batchId } = req.params;
    const documents = await Document.find({ batchId, status: 'approved' });

    const pack = documents.map((doc) => ({
      ...doc.toObject(),
      downloadUrl: documentService.getSignedUrl(doc.fileKey),
    }));

    await auditService.log({
      actorUserId: req.user._id,
      actorOrgId: req.user.orgId?._id,
      entityType: 'batch',
      entityId: batchId,
      action: 'downloaded',
      metadata: { type: 'audit_pack' },
    });

    res.json({ documents: pack });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createRFQ = async (req, res) => {
  try {
    const request = await BuyerRequest.create({
      buyerOrgId: req.user.orgId?._id,
      userId: req.user._id,
      type: 'rfq',
      payload: req.body,
    });
    res.status(201).json({ request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createSampleRequest = async (req, res) => {
  try {
    const request = await BuyerRequest.create({
      buyerOrgId: req.user.orgId?._id,
      userId: req.user._id,
      type: 'sample',
      payload: req.body,
    });
    res.status(201).json({ request });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const aiExplain = async (req, res) => {
  try {
    const { batchId } = req.params;
    const batch = await Batch.findById(batchId).populate('productId');
    const documents = await Document.find({ batchId, status: 'approved' });

    const explanation = await aiService.generateExplanation({
      scope: 'buyer',
      batchSummary: {
        product: batch.productId?.name,
        batchCode: batch.batchCode,
        timeline: batch.traceTimeline,
        quantity: batch.quantity,
        unit: batch.unit,
      },
      documentText: documents
        .map((d) => `${d.docType}: ${d.title} (${d.issuer}) Valid: ${d.validFrom} - ${d.validTo}`)
        .join('\n'),
      batchId,
    });

    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const { batchId } = req.params;
    const messages = await Message.find({ batchId })
      .populate('senderId', 'name role')
      .sort({ createdAt: 1 });
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { batchId } = req.params;
    const message = await Message.create({
      threadId: `batch_${batchId}`,
      batchId,
      senderId: req.user._id,
      senderOrgId: req.user.orgId?._id,
      body: req.body.body,
    });
    res.status(201).json({ message });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  listBatches,
  getBatch,
  getAuditPack,
  createRFQ,
  createSampleRequest,
  aiExplain,
  getMessages,
  sendMessage,
};
