const Incident = require('../models/Incident');
const Deployment = require('../models/Deployment');
const crud = require('./crud');

const c = crud(Incident, { filterFields: ['severity', 'status'], searchField: 'title', populate: 'deployment' });
const baseCreate = c.create;
const baseUpdate = c.update;

const checkDeployment = c.wrap(async (req, res, next) => {
  if (req.body.deployment && !(await Deployment.exists({ _id: req.body.deployment }))) {
    return res.status(400).json({ message: 'Linked deployment does not exist' });
  }
  next();
});

c.create = [checkDeployment, baseCreate];
c.update = [checkDeployment, baseUpdate];

c.stats = c.wrap(async (req, res) => {
  const [byStatus, bySeverity, deployments] = await Promise.all([
    Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Deployment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);
  const toObj = (arr) => Object.fromEntries(arr.map((x) => [x._id, x.count]));
  res.json({ incidentsByStatus: toObj(byStatus), incidentsBySeverity: toObj(bySeverity), deploymentsByStatus: toObj(deployments) });
});

module.exports = c;
