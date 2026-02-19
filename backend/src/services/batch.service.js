const Batch = require('../models/Batch');
const BatchVersion = require('../models/BatchVersion');
const Document = require('../models/Document');

const createBatch = async (data, userId) => {
  const batch = await Batch.create({ ...data, createdBy: userId });
  return batch;
};

const updateBatch = async (batchId, data) => {
  const batch = await Batch.findByIdAndUpdate(batchId, data, { new: true });
  if (!batch) throw new Error('Batch not found');
  return batch;
};

const getBatchById = async (batchId) => {
  const batch = await Batch.findById(batchId)
    .populate('productId')
    .populate('createdBy', 'name email');
  if (!batch) throw new Error('Batch not found');
  return batch;
};

const listBatches = async (filters = {}) => {
  const query = {};
  if (filters.status) query.status = filters.status;
  if (filters.productId) query.productId = filters.productId;
  if (filters.search) {
    query.batchCode = { $regex: filters.search, $options: 'i' };
  }

  return Batch.find(query)
    .populate('productId', 'name sku')
    .sort({ createdAt: -1 })
    .limit(filters.limit || 50)
    .skip(filters.offset || 0);
};

const publishBatch = async (batchId, visibilityConfig, summary, userId) => {
  const batch = await Batch.findById(batchId);
  if (!batch) throw new Error('Batch not found');

  // Deactivate previous versions
  await BatchVersion.updateMany(
    { batchId, isActive: true },
    { isActive: false }
  );

  const version = await BatchVersion.create({
    batchId,
    visibilityConfig,
    publicSummary: summary,
    createdBy: userId,
    isActive: true,
  });

  batch.latestPublishedVersionId = version._id;
  batch.status = 'published';
  await batch.save();

  return version;
};

const getPublicBatch = async (publicToken) => {
  const version = await BatchVersion.findOne({
    publicToken,
    isActive: true,
  });
  if (!version) throw new Error('Batch not found');

  const batch = await Batch.findById(version.batchId).populate(
    'productId',
    'name sku category image'
  );

  const docs = await Document.find({
    batchId: version.batchId,
    visibility: 'public',
    status: 'approved',
  });

  return { batch, version, documents: docs };
};

module.exports = {
  createBatch,
  updateBatch,
  getBatchById,
  listBatches,
  publishBatch,
  getPublicBatch,
};
