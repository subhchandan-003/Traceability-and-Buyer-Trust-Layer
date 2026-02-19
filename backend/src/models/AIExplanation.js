const mongoose = require('mongoose');

const aiExplanationSchema = new mongoose.Schema(
  {
    scope: { type: String, enum: ['public', 'buyer'], required: true },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
    promptVersion: { type: String, required: true },
    modelName: { type: String, default: 'gemini-pro' },
    outputText: { type: String, required: true },
    approvedForPublic: { type: Boolean, default: false },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

aiExplanationSchema.index({ batchId: 1, scope: 1 });

module.exports = mongoose.model('AIExplanation', aiExplanationSchema);
