const mongoose = require('mongoose');

const accessGrantSchema = new mongoose.Schema(
  {
    buyerOrgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Org',
      required: true,
    },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    rolesAllowed: [
      {
        type: String,
        enum: ['BUYER_QA', 'BUYER_PROCUREMENT', 'AUDITOR'],
      },
    ],
    expiresAt: { type: Date, required: true },
    revoked: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

accessGrantSchema.index({ buyerOrgId: 1, batchId: 1 });
accessGrantSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('AccessGrant', accessGrantSchema);
