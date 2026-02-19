const batchService = require('../services/batch.service');
const analyticsService = require('../services/analytics.service');
const aiService = require('../services/ai.service');

const getPublicBatch = async (req, res) => {
  try {
    const { publicToken } = req.params;
    const data = await batchService.getPublicBatch(publicToken);
    res.json(data);
  } catch (err) {
    res.status(404).json({ error: 'Batch not found' });
  }
};

const getPublicDocuments = async (req, res) => {
  try {
    const { publicToken } = req.params;
    const data = await batchService.getPublicBatch(publicToken);
    res.json({ documents: data.documents });
  } catch (err) {
    res.status(404).json({ error: 'Documents not found' });
  }
};

const recordScan = async (req, res) => {
  try {
    const { publicToken } = req.body;
    await analyticsService.recordScanEvent(publicToken, {
      userAgent: req.headers['user-agent'],
      ip: req.ip,
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record scan' });
  }
};

const getPublicExplanation = async (req, res) => {
  try {
    const { publicToken } = req.params;
    const data = await batchService.getPublicBatch(publicToken);

    // Check cache first
    let explanation = await aiService.getCachedExplanation(
      data.batch._id,
      'public'
    );
    if (explanation && explanation.approvedForPublic) {
      return res.json({ explanation });
    }

    // Generate new
    explanation = await aiService.generateExplanation({
      scope: 'public',
      batchSummary: {
        product: data.batch.productId?.name,
        batchCode: data.batch.batchCode,
        timeline: data.batch.traceTimeline,
        documents: data.documents.map((d) => ({
          type: d.docType,
          title: d.title,
          metrics: d.labMetrics,
        })),
      },
      batchId: data.batch._id,
    });

    res.json({ explanation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getPublicBatch, getPublicDocuments, recordScan, getPublicExplanation };
