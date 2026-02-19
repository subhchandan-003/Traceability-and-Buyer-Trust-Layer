const mongoose = require('mongoose');

const buyerRequestSchema = new mongoose.Schema(
  {
    buyerOrgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Org',
      required: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['rfq', 'sample'], required: true },
    payload: {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      moq: { type: Number },
      deliveryLocation: { type: String },
      targetTimeline: { type: String },
      notes: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'accepted', 'declined'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

buyerRequestSchema.index({ buyerOrgId: 1, status: 1 });

module.exports = mongoose.model('BuyerRequest', buyerRequestSchema);
