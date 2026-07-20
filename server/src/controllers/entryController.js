import Entry from '../models/Entry.js';
import Collection from '../models/Collection.js';
import { visibilityFilter } from '../middleware/auth.js';

export async function list(req, res) {
  const filter = { ...visibilityFilter(req) };
  if (req.query.language) filter.language = req.query.language;
  if (req.query.collection) filter.collectionRef = req.query.collection;
  if (req.query.discipline) filter.discipline = req.query.discipline;

  if (req.query.archive || req.query.estate) {
    const collectionFilter = {};
    if (req.query.archive) collectionFilter.archive = req.query.archive;
    if (req.query.estate) collectionFilter.estate = req.query.estate;
    const collections = await Collection.find(collectionFilter).select('_id');
    filter.collectionRef = { $in: collections.map((c) => c._id) };
  }

  const docs = await Entry.find(filter).populate('language collectionRef').sort({ title: 1 });
  res.json(docs);
}

export async function get(req, res) {
  const doc = await Entry.findOne({ _id: req.params.id, ...visibilityFilter(req) }).populate(
    'language collectionRef'
  );
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function create(req, res) {
  const doc = await Entry.create(req.body);
  res.status(201).json(doc);
}

export async function update(req, res) {
  const doc = await Entry.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.json(doc);
}

export async function remove(req, res) {
  const doc = await Entry.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
}
