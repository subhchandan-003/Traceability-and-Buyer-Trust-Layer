const mongoose = require('mongoose');
const AuditEvent = require('../models/AuditEvent');
const BatchVersion = require('../models/BatchVersion');
const Batch = require('../models/Batch');

const recordScanEvent = async (publicToken, metadata = {}) => {
  const version = await BatchVersion.findOne({ publicToken });
  if (!version) return null;

  return AuditEvent.create({
    entityType: 'batch',
    entityId: version.batchId,
    action: 'viewed',
    metadata: { source: 'public_scan', ...metadata },
  });
};

const getAnalytics = async (filters = {}) => {
  const days = parseInt(filters.days) || 30;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const match = { 'metadata.source': 'public_scan', createdAt: { $gte: since } };
  if (filters.batchId) {
    match.entityId = new mongoose.Types.ObjectId(filters.batchId);
  }

  // ── Daily scan timeline ──
  const dailyPipeline = [
    { $match: match },
    {
      $group: {
        _id: { date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.date': 1 } },
  ];

  // ── Per-batch breakdown ──
  const batchPipeline = [
    { $match: match },
    {
      $group: {
        _id: '$entityId',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ];

  // ── Summary stats ──
  const summaryPipeline = [
    { $match: match },
    {
      $group: {
        _id: null,
        totalScans: { $sum: 1 },
        uniqueBatches: { $addToSet: '$entityId' },
      },
    },
  ];

  // ── Week-over-week comparison ──
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
  const wowPipeline = [
    {
      $match: { 'metadata.source': 'public_scan', createdAt: { $gte: twoWeeksAgo } },
    },
    {
      $group: {
        _id: {
          week: {
            $cond: [{ $gte: ['$createdAt', weekAgo] }, 'current', 'previous'],
          },
        },
        count: { $sum: 1 },
      },
    },
  ];

  // ── Hourly distribution (for heatmap) ──
  const hourlyPipeline = [
    { $match: match },
    {
      $group: {
        _id: { hour: { $hour: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.hour': 1 } },
  ];

  const [daily, perBatch, summaryArr, wowArr, hourly] = await Promise.all([
    AuditEvent.aggregate(dailyPipeline),
    AuditEvent.aggregate(batchPipeline),
    AuditEvent.aggregate(summaryPipeline),
    AuditEvent.aggregate(wowPipeline),
    AuditEvent.aggregate(hourlyPipeline),
  ]);

  // Enrich batch breakdown with batch codes
  const batchIds = perBatch.map((b) => b._id);
  const batchDocs = await Batch.find({ _id: { $in: batchIds } }).select('batchCode productId').populate('productId', 'name');
  const batchMap = {};
  batchDocs.forEach((b) => {
    batchMap[b._id.toString()] = { batchCode: b.batchCode, productName: b.productId?.name || 'Unknown' };
  });

  const batchBreakdown = perBatch.map((b) => ({
    batchId: b._id,
    count: b.count,
    batchCode: batchMap[b._id.toString()]?.batchCode || 'Unknown',
    productName: batchMap[b._id.toString()]?.productName || 'Unknown',
  }));

  // Summary
  const summary = summaryArr[0] || { totalScans: 0, uniqueBatches: [] };
  const peakDay = daily.reduce((max, d) => (d.count > (max?.count || 0) ? d : max), null);
  const currentWeek = wowArr.find((w) => w._id.week === 'current')?.count || 0;
  const previousWeek = wowArr.find((w) => w._id.week === 'previous')?.count || 0;
  const wowChange = previousWeek > 0 ? Math.round(((currentWeek - previousWeek) / previousWeek) * 100) : currentWeek > 0 ? 100 : 0;

  return {
    daily,
    batchBreakdown,
    hourly,
    summary: {
      totalScans: summary.totalScans,
      uniqueBatches: summary.uniqueBatches?.length || 0,
      peakDay: peakDay ? { date: peakDay._id.date, count: peakDay.count } : null,
      currentWeek,
      previousWeek,
      wowChange,
    },
  };
};

module.exports = { recordScanEvent, getAnalytics };
