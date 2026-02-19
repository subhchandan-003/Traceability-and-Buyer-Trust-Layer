const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Document = require('../models/Document');
const { uploadDir } = require('../config/env');

const ensureUploadDir = () => {
  const dir = path.resolve(uploadDir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
};

const uploadDocument = async (file, metadata, userId) => {
  const dir = ensureUploadDir();
  const ext = path.extname(file.originalname);
  const fileKey = `${Date.now()}_${crypto.randomBytes(8).toString('hex')}${ext}`;
  const filePath = path.join(dir, fileKey);

  fs.writeFileSync(filePath, file.buffer);

  const hash = crypto.createHash('sha256').update(file.buffer).digest('hex');

  const doc = await Document.create({
    batchId: metadata.batchId,
    docType: metadata.docType,
    visibility: metadata.visibility || 'buyer',
    fileKey,
    fileHash: hash,
    title: metadata.title || file.originalname,
    issuer: metadata.issuer || '',
    validFrom: metadata.validFrom,
    validTo: metadata.validTo,
    labMetrics: metadata.labMetrics || [],
    uploadedBy: userId,
  });

  return doc;
};

const getDocumentsByBatch = async (batchId, visibility) => {
  const query = { batchId };
  if (visibility) query.visibility = visibility;
  return Document.find(query).sort({ docType: 1, createdAt: -1 });
};

const getSignedUrl = (fileKey) => {
  // In production, you'd generate a pre-signed URL from S3/GCS.
  // For local dev, we serve from the /uploads route.
  return `/uploads/${fileKey}`;
};

const approveDocument = async (docId, userId) => {
  const doc = await Document.findByIdAndUpdate(
    docId,
    { status: 'approved', approvedBy: userId },
    { new: true }
  );
  if (!doc) throw new Error('Document not found');
  return doc;
};

module.exports = {
  uploadDocument,
  getDocumentsByBatch,
  getSignedUrl,
  approveDocument,
};
