const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    batchCode: { type: String, required: true, unique: true, trim: true },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    originTags: {
      region: { type: String, default: '' },
      cluster: { type: String, default: '' },
      hub: { type: String, default: '' },
    },
    packDate: { type: Date },
    quantity: { type: Number, default: 0 },
    unit: { type: String, default: 'kg' },
    status: {
      type: String,
      enum: ['draft', 'ready', 'published', 'archived'],
      default: 'draft',
    },
    latestPublishedVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BatchVersion',
    },
    traceTimeline: [
      {
        stage: { type: String },
        label: { type: String },
        date: { type: Date },
        location: { type: String },
        evidenceType: { type: String },
        notes: { type: String, default: '' },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// unique already set on field; only add compound index
batchSchema.index({ productId: 1, status: 1 });

module.exports = mongoose.model('Batch', batchSchema);
