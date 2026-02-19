const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema(
  {
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    docType: {
      type: String,
      enum: ['lab_report', 'certificate', 'process_proof', 'image', 'other'],
      required: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'buyer'],
      default: 'buyer',
    },
    fileKey: { type: String, required: true },
    fileHash: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    issuer: { type: String, default: '' },
    validFrom: { type: Date },
    validTo: { type: Date },
    labMetrics: [
      {
        name: { type: String },
        value: { type: String },
        unit: { type: String },
        status: { type: String, enum: ['pass', 'fail', 'pending'] },
      },
    ],
    status: {
      type: String,
      enum: ['pending_review', 'approved', 'rejected'],
      default: 'pending_review',
    },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

documentSchema.index({ batchId: 1, docType: 1, visibility: 1 });
documentSchema.index({ status: 1 });

module.exports = mongoose.model('Document', documentSchema);
