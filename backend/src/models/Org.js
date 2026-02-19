const mongoose = require('mongoose');

const orgSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['FPO', 'BUYER'], required: true },
    logo: { type: String, default: '' },
    website: { type: String, default: '' },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Org', orgSchema);
