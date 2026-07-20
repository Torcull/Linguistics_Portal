import PhysicalUnit from '../models/PhysicalUnit.js';
import ItemPhysicalUnit from '../models/ItemPhysicalUnit.js';
import LocationLog from '../models/LocationLog.js';

export async function list(req, res) {
  const filter = {};
  if (req.query.parent === 'root') filter.parent = null;
  else if (req.query.parent) filter.parent = req.query.parent;
  if (req.query.collection) filter.collectionRef = req.query.collection;
  if (req.query.archive) filter.archive = req.query.archive;
  const docs = await PhysicalUnit.find(filter).sort({ referenceNumber: 1 });
  res.json(docs);
}

export async function get(req, res) {
  const doc = await PhysicalUnit.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  const children = await PhysicalUnit.find({ parent: doc._id });
  const itemLinks = await ItemPhysicalUnit.find({ physicalUnit: doc._id }).populate('item');
  const locationLog = await LocationLog.find({ physicalUnit: doc._id }).sort({ observedAt: 1 }).populate('user', 'name');
  res.json({ ...doc.toObject(), children, items: itemLinks, locationLog });
}

export async function addLocationLogEntry(req, res) {
  const { action, observedAt } = req.body;
  if (!action) return res.status(400).json({ error: 'action is required' });
  const entry = await LocationLog.create({
    physicalUnit: req.params.id,
    user: req.user ? req.user._id : null,
    action,
    observedAt: observedAt || undefined,
  });
  // Keep currentLocation as a denormalized "latest known" cache for quick display.
  await PhysicalUnit.findByIdAndUpdate(req.params.id, { currentLocation: action });
  res.status(201).json(entry);
}

export async function create(req, res) {
  const doc = await PhysicalUnit.create(req.body);
  res.status(201).json(doc);
}

export async function update(req, res) {
  const doc = await PhysicalUnit.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function remove(req, res) {
  const doc = await PhysicalUnit.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
}
