const mongoose = require('mongoose');

const auditEventSchema = new mongoose.Schema(
  {
    actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorOrgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Org' },
    entityType: {
      type: String,
      enum: ['batch', 'document', 'access_grant', 'user', 'batch_version'],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    action: {
      type: String,
      enum: [
        'viewed',
        'downloaded',
        'published',
        'approved',
        'rejected',
        'revoked',
        'created',
        'updated',
        'deleted',
        'login',
      ],
      required: true,
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

auditEventSchema.index({ createdAt: -1 });
auditEventSchema.index({ entityType: 1, entityId: 1 });
auditEventSchema.index({ actorUserId: 1 });

module.exports = mongoose.model('AuditEvent', auditEventSchema);
