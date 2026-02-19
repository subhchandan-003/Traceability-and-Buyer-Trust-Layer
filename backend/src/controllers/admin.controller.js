const batchService = require('../services/batch.service');
const documentService = require('../services/document.service');
const auditService = require('../services/audit.service');
const analyticsService = require('../services/analytics.service');
const AccessGrant = require('../models/AccessGrant');
const Product = require('../models/Product');
const BuyerRequest = require('../models/BuyerRequest');
const { generateQR } = require('../utils/qrGenerator');
const { clientOrigin } = require('../config/env');

// ── Batches ──────────────────────────────────────

const createBatch = async (req, res) => {
  try {
    const batch = await batchService.createBatch(req.body, req.user._id);
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'batch',
      entityId: batch._id,
      action: 'created',
    });
    res.status(201).json({ batch });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const updateBatch = async (req, res) => {
  try {
    const batch = await batchService.updateBatch(req.params.batchId, req.body);
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'batch',
      entityId: batch._id,
      action: 'updated',
    });
    res.json({ batch });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const listBatches = async (req, res) => {
  try {
    const batches = await batchService.listBatches(req.query);
    res.json({ batches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBatch = async (req, res) => {
  try {
    const batch = await batchService.getBatchById(req.params.batchId);
    res.json({ batch });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

const publishBatch = async (req, res) => {
  try {
    const { visibilityConfig, publicSummary } = req.body;
    const version = await batchService.publishBatch(
      req.params.batchId,
      visibilityConfig,
      publicSummary,
      req.user._id
    );

    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'batch_version',
      entityId: version._id,
      action: 'published',
    });

    // Generate QR
    const url = `${clientOrigin}/p/${version.publicToken}`;
    const qrSvg = await generateQR(url, { type: 'svg' });
    const qrPng = await generateQR(url, { type: 'png' });

    res.json({ version, qr: { svg: qrSvg, png: qrPng, url } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ── Documents ────────────────────────────────────

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File required' });
    }
    const doc = await documentService.uploadDocument(req.file, req.body, req.user._id);
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'document',
      entityId: doc._id,
      action: 'created',
    });
    res.status(201).json({ document: doc });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const approveDocument = async (req, res) => {
  try {
    const doc = await documentService.approveDocument(req.params.docId, req.user._id);
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'document',
      entityId: doc._id,
      action: 'approved',
    });
    res.json({ document: doc });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getDocuments = async (req, res) => {
  try {
    const docs = await documentService.getDocumentsByBatch(req.params.batchId);
    res.json({ documents: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Access Grants ────────────────────────────────

const createAccessGrant = async (req, res) => {
  try {
    const grant = await AccessGrant.create({
      ...req.body,
      createdBy: req.user._id,
    });
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'access_grant',
      entityId: grant._id,
      action: 'created',
    });
    res.status(201).json({ grant });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const revokeAccessGrant = async (req, res) => {
  try {
    const grant = await AccessGrant.findByIdAndUpdate(
      req.params.grantId,
      { revoked: true },
      { new: true }
    );
    await auditService.log({
      actorUserId: req.user._id,
      entityType: 'access_grant',
      entityId: grant._id,
      action: 'revoked',
    });
    res.json({ grant });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const listAccessGrants = async (req, res) => {
  try {
    const grants = await AccessGrant.find()
      .populate('buyerOrgId', 'name')
      .populate('batchId', 'batchCode')
      .sort({ createdAt: -1 });
    res.json({ grants });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Audit Logs ───────────────────────────────────

const getAuditLogs = async (req, res) => {
  try {
    const result = await auditService.getAuditLogs(req.query);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Analytics ────────────────────────────────────

const getAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getAnalytics(req.query);
    res.json({ analytics: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ── Products ─────────────────────────────────────

const listProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// ── Buyer Requests ───────────────────────────────

const listBuyerRequests = async (req, res) => {
  try {
    const requests = await BuyerRequest.find()
      .populate('buyerOrgId', 'name')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createBatch,
  updateBatch,
  listBatches,
  getBatch,
  publishBatch,
  uploadDocument,
  approveDocument,
  getDocuments,
  createAccessGrant,
  revokeAccessGrant,
  listAccessGrants,
  getAuditLogs,
  getAnalytics,
  listProducts,
  createProduct,
  listBuyerRequests,
};
