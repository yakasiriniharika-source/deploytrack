const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
    status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open' },
    deployment: { type: mongoose.Schema.Types.ObjectId, ref: 'Deployment', default: null },
    resolution: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Incident', incidentSchema);
