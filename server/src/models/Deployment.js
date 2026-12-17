const mongoose = require('mongoose');

const deploymentSchema = new mongoose.Schema(
  {
    service: { type: String, required: true, trim: true, maxlength: 80 },
    version: { type: String, required: true, trim: true, maxlength: 40 },
    environment: { type: String, enum: ['dev', 'staging', 'production'], required: true },
    status: { type: String, enum: ['success', 'failed', 'rolled_back'], default: 'success' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Deployment', deploymentSchema);
