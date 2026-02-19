const { GoogleGenerativeAI } = require('@google/generative-ai');
const AIExplanation = require('../models/AIExplanation');
const { geminiApiKey } = require('../config/env');

const PROMPT_VERSION = 'v1.0';

const PROMPT_TEMPLATES = {
  public: {
    system: `You are a trust assistant for food product traceability. Explain verification evidence in simple, consumer-friendly terms. Do NOT make health claims. If evidence is missing, say "not provided". Keep language warm, clear, and jargon-free.`,
    format: `Respond with:
1. **Summary** (3-5 bullet points of what was verified)
2. **What this means for you** (2-3 sentences a consumer can understand)
3. **What this does NOT claim** (important disclaimers)`,
  },
  buyer: {
    system: `You are a compliance assistant for institutional buyers. Summarize batch documents, highlight gaps, and note certificate validity. Do NOT invent standards. If any document validity is unknown, mark as "unknown".`,
    format: `Respond with:
1. **Overview** (1 paragraph batch summary)
2. **Document Review** (bullet per document: type, status, validity)
3. **Gaps & Actions** (any missing or expiring documents)
4. **Recommendations** (next steps for procurement/QA)`,
  },
};

const generateExplanation = async ({ scope, batchSummary, documentText, batchId, documentId }) => {
  if (!geminiApiKey) {
    return {
      outputText: 'AI explanation is not configured. Please add a Gemini API key.',
      promptVersion: PROMPT_VERSION,
      modelName: 'none',
    };
  }

  const genAI = new GoogleGenerativeAI(geminiApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

  const template = PROMPT_TEMPLATES[scope] || PROMPT_TEMPLATES.public;

  const prompt = `${template.system}

BATCH DATA:
${JSON.stringify(batchSummary, null, 2)}

${documentText ? `DOCUMENT TEXT:\n${documentText}\n` : ''}
${template.format}`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Cache the result
    const explanation = await AIExplanation.create({
      scope,
      batchId,
      documentId: documentId || undefined,
      promptVersion: PROMPT_VERSION,
      modelName: 'gemini-pro',
      outputText: text,
      approvedForPublic: false,
    });

    return explanation;
  } catch (err) {
    console.error('Gemini API error:', err.message);
    throw new Error('Failed to generate AI explanation');
  }
};

const getCachedExplanation = async (batchId, scope) => {
  return AIExplanation.findOne({ batchId, scope })
    .sort({ createdAt: -1 });
};

module.exports = { generateExplanation, getCachedExplanation };
