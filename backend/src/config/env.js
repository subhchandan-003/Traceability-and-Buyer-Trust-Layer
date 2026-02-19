require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/traceability_trust_dev',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_change_me',
    accessTTL: process.env.JWT_ACCESS_TTL || '15m',
    refreshTTL: process.env.JWT_REFRESH_TTL || '7d',
  },
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  uploadDir: process.env.UPLOAD_DIR || './uploads',
  signedUrlTTL: parseInt(process.env.SIGNED_URL_TTL || '3600', 10),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
