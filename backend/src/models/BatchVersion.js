const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const batchVersionSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    publicToken: {
      type: String,
      unique: true,
      default: () => uuidv4().replace(/-/g, ''),
    },
    visibilityConfig: {
      showLabResults: { type: Boolean, default: true },
      showCertificates: { type: Boolean, default: true },
      showProcessProof: { type: Boolean, default: true },
      showTimeline: { type: Boolean, default: true },
    },
    publicSummary: {
      headline: { type: String, default: '' },
      trustChips: [
        {
          label: { type: String },
          icon: { type: String },
          active: { type: Boolean, default: true },
        },
      ],
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// unique already set on field; only add compound index
batchVersionSchema.index({ batchId: 1, isActive: 1 });

module.exports = mongoose.model('BatchVersion', batchVersionSchema);
