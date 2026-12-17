// Generic CRUD factory keeps controllers small and consistent.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = (Model, { filterFields = [], searchField, populate } = {}) => ({
  list: wrap(async (req, res) => {
    const filter = {};
    filterFields.forEach((f) => { if (req.query[f]) filter[f] = req.query[f]; });
    if (req.query.q && searchField) filter[searchField] = new RegExp(String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    let query = Model.find(filter).sort({ createdAt: -1 });
    if (populate) query = query.populate(populate);
    res.json(await query);
  }),
  create: wrap(async (req, res) => {
    const doc = await Model.create(req.body);
    res.status(201).json(doc);
  }),
  update: wrap(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json(doc);
  }),
  remove: wrap(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  }),
  wrap,
});
