// Generic CRUD controller factory for simple reference models (Archive, Estate,
// Collection, Language) that have no visibility/moderation rules of their own.
export function crudFactory(Model) {
  return {
    async list(req, res) {
      const docs = await Model.find().sort({ createdAt: -1 });
      res.json(docs);
    },
    async get(req, res) {
      const doc = await Model.findById(req.params.id);
      if (!doc) return res.status(404).json({ error: 'Not found' });
      res.json(doc);
    },
    async create(req, res) {
      const doc = await Model.create(req.body);
      res.status(201).json(doc);
    },
    async update(req, res) {
      const doc = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!doc) return res.status(404).json({ error: 'Not found' });
      res.json(doc);
    },
    async remove(req, res) {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ error: 'Not found' });
      res.status(204).end();
    },
  };
}
