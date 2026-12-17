const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const crud = require('./crud');

const c = crud(Deployment, { filterFields: ['environment', 'status'], searchField: 'service' });

// Deleting a deployment also unlinks its incidents so no dangling references remain.
c.remove = c.wrap(async (req, res) => {
  const doc = await Deployment.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  await Incident.updateMany({ deployment: doc._id }, { deployment: null });
  res.json({ message: 'Deleted' });
});

module.exports = c;
