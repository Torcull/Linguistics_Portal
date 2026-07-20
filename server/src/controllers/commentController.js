import Comment from '../models/Comment.js';

const RECORD_FIELDS = ['entry', 'item', 'physicalUnit', 'scan'];

export async function list(req, res) {
  const filter = {};
  const targetField = RECORD_FIELDS.find((f) => req.query[f]);
  if (targetField) filter[targetField] = req.query[targetField];

  // Non-admins only see approved comments (plus their own pending ones).
  if (req.user?.role !== 'admin') {
    filter.$or = [{ status: 'approved' }, ...(req.user ? [{ status: 'pending', user: req.user._id }] : [])];
  }

  const docs = await Comment.find(filter).populate('user', 'name role').sort({ createdAt: -1 });
  res.json(docs);
}

export async function create(req, res) {
  const { entry, item, physicalUnit, scan, identityTag, content } = req.body;
  const targets = [entry, item, physicalUnit, scan].filter(Boolean);
  if (targets.length !== 1) {
    return res.status(400).json({ error: 'Exactly one of entry, item, physicalUnit, scan is required' });
  }
  if (!content) return res.status(400).json({ error: 'content is required' });

  const doc = await Comment.create({
    user: req.user ? req.user._id : null,
    entry: entry || null,
    item: item || null,
    physicalUnit: physicalUnit || null,
    scan: scan || null,
    identityTag: identityTag || null,
    content,
    status: 'pending',
  });
  res.status(201).json(doc);
}

export async function moderate(req, res) {
  const { status } = req.body;
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be approved or rejected' });
  }
  const doc = await Comment.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function pending(req, res) {
  const docs = await Comment.find({ status: 'pending' }).populate('user', 'name role').sort({ createdAt: 1 });
  res.json(docs);
}
