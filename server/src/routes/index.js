const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const d = require('../controllers/deployments');
const i = require('../controllers/incidents');

const ENV = ['dev', 'staging', 'production'];
const DSTATUS = ['success', 'failed', 'rolled_back'];
const SEV = ['low', 'medium', 'high', 'critical'];
const ISTATUS = ['open', 'investigating', 'resolved'];

const deploymentRules = (required) => {
  const opt = (chain) => (required ? chain : chain.optional());
  return [
    opt(body('service').trim().notEmpty().withMessage('Service is required').isLength({ max: 80 })),
    opt(body('version').trim().notEmpty().withMessage('Version is required').isLength({ max: 40 })),
    opt(body('environment').isIn(ENV).withMessage(`Environment must be one of: ${ENV.join(', ')}`)),
    body('status').optional().isIn(DSTATUS).withMessage(`Status must be one of: ${DSTATUS.join(', ')}`),
    body('notes').optional().isLength({ max: 500 }),
    validate,
  ];
};

const incidentRules = (required) => {
  const opt = (chain) => (required ? chain : chain.optional());
  return [
    opt(body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 })),
    opt(body('severity').isIn(SEV).withMessage(`Severity must be one of: ${SEV.join(', ')}`)),
    body('status').optional().isIn(ISTATUS).withMessage(`Status must be one of: ${ISTATUS.join(', ')}`),
    body('deployment').optional({ nullable: true, checkFalsy: true }).isMongoId().withMessage('Invalid deployment id'),
    body('resolution').optional().isLength({ max: 500 }),
    validate,
  ];
};

router.get('/deployments', d.list);
router.post('/deployments', deploymentRules(true), d.create);
router.put('/deployments/:id', deploymentRules(false), d.update);
router.delete('/deployments/:id', d.remove);

router.get('/incidents/stats', i.stats);
router.get('/incidents', i.list);
router.post('/incidents', incidentRules(true), i.create);
router.put('/incidents/:id', incidentRules(false), i.update);
router.delete('/incidents/:id', i.remove);

module.exports = router;
