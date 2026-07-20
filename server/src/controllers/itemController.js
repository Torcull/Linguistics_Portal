import IntellectualItem from '../models/IntellectualItem.js';
import ItemPhysicalUnit from '../models/ItemPhysicalUnit.js';
import Scan from '../models/Scan.js';
import { visibilityFilter } from '../middleware/auth.js';

export async function list(req, res) {
  const filter = { ...visibilityFilter(req) };
  if (req.query.entry) filter.entry = req.query.entry;
  if (req.query.language) filter.language = req.query.language;
  if (req.query.type) filter.type = req.query.type;
  const docs = await IntellectualItem.find(filter).populate('entry language').sort({ title: 1 });
  res.json(docs);
}

export async function get(req, res) {
  const doc = await IntellectualItem.findOne({ _id: req.params.id, ...visibilityFilter(req) }).populate(
    'entry language'
  );
  if (!doc) return res.status(404).json({ error: 'Not found' });
  const scans = await Scan.find({ item: doc._id, ...visibilityFilter(req) });
  const unitLinks = await ItemPhysicalUnit.find({ item: doc._id }).populate('physicalUnit');
  res.json({ ...doc.toObject(), scans, physicalUnits: unitLinks });
}

export async function create(req, res) {
  const doc = await IntellectualItem.create(req.body);
  res.status(201).json(doc);
}

export async function update(req, res) {
  const doc = await IntellectualItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function remove(req, res) {
  const doc = await IntellectualItem.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
}

export async function linkPhysicalUnit(req, res) {
  const { physicalUnitId, notes } = req.body;
  const link = await ItemPhysicalUnit.create({ item: req.params.id, physicalUnit: physicalUnitId, notes });
  res.status(201).json(link);
}
