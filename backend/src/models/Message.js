const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    threadId: { type: String, required: true },
    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Batch',
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Org' },
    body: { type: String, required: true },
    attachments: [{ type: String }],
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

messageSchema.index({ threadId: 1, createdAt: 1 });
messageSchema.index({ batchId: 1 });

module.exports = mongoose.model('Message', messageSchema);
