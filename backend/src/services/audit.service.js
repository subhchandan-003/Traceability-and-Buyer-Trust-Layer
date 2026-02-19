const AuditEvent = require('../models/AuditEvent');

const log = async ({ actorUserId, actorOrgId, entityType, entityId, action, metadata }) => {
  return AuditEvent.create({
    actorUserId: actorUserId || null,
    actorOrgId: actorOrgId || null,
    entityType,
    entityId,
    action,
    metadata: metadata || {},
  });
};

const getAuditLogs = async (filters = {}) => {
  const query = {};
  if (filters.entityType) query.entityType = filters.entityType;
  if (filters.entityId) query.entityId = filters.entityId;
  if (filters.actorUserId) query.actorUserId = filters.actorUserId;
  if (filters.action) query.action = filters.action;

  // Exclude public_scan events from audit trail (they go to analytics)
  query['metadata.source'] = { $ne: 'public_scan' };

  // Search by actor name
  const limit = parseInt(filters.limit) || 200;
  const offset = parseInt(filters.offset) || 0;

  const logs = await AuditEvent.find(query)
    .populate('actorUserId', 'name email role')
    .populate('actorOrgId', 'name')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(offset);

  const total = await AuditEvent.countDocuments(query);

  return { logs, total };
};

module.exports = { log, getAuditLogs };
