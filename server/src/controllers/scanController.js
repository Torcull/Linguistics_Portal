import Scan from '../models/Scan.js';
import { visibilityFilter } from '../middleware/auth.js';

export async function list(req, res) {
  const filter = { ...visibilityFilter(req) };
  if (req.query.item) filter.item = req.query.item;
  const docs = await Scan.find(filter);
  res.json(docs);
}

export async function create(req, res) {
  const doc = await Scan.create(req.body);
  res.status(201).json(doc);
}

export async function update(req, res) {
  const doc = await Scan.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function remove(req, res) {
  const doc = await Scan.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
}
