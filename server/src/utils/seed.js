import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';

import Archive from '../models/Archive.js';
import Estate from '../models/Estate.js';
import Collection from '../models/Collection.js';
import Language from '../models/Language.js';
import PhysicalUnit from '../models/PhysicalUnit.js';
import Entry from '../models/Entry.js';
import IntellectualItem from '../models/IntellectualItem.js';
import ItemPhysicalUnit from '../models/ItemPhysicalUnit.js';
import Scan from '../models/Scan.js';
import User from '../models/User.js';
import Comment from '../models/Comment.js';
import LocationLog from '../models/LocationLog.js';

async function seed() {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all(
    [
      Archive,
      Estate,
      Collection,
      Language,
      PhysicalUnit,
      Entry,
      IntellectualItem,
      ItemPhysicalUnit,
      Scan,
      User,
      Comment,
      LocationLog,
    ].map((M) => M.deleteMany({}))
  );

  const archive = await Archive.create({
    name: 'Ibero-Amerikanisches Institut (IAI) Berlin',
    country: 'Germany',
    website: 'https://www.iai.spk-berlin.de',
  });

  const estate = await Estate.create({ name: 'Estate of a field linguist (example)', archive: archive._id });

  const collection = await Collection.create({
    name: 'Peru & Ecuador field materials',
    description: 'Field notes, wordlists, and grammars collected across Peru and Ecuador.',
    estate: estate._id,
    archive: archive._id,
  });

  const [quechua, shuar, awajun] = await Language.create([
    {
      name: 'Southern Quechua',
      alternateNames: ['Qhichwa', 'Runasimi'],
      isoCode: 'quz',
      family: 'Quechuan',
      region: 'Peru',
      l1Speakers: '~5,000,000 (approximate, varies by source)',
      status: 'vulnerable',
      surveyStatus: 'partial',
      latitude: -13.5319,
      longitude: -71.9675,
    },
    {
      name: 'Shuar',
      isoCode: 'jiv',
      family: 'Jivaroan',
      region: 'Ecuador',
      l1Speakers: '~35,000',
      status: 'vulnerable',
      surveyStatus: 'not_started',
      latitude: -2.9,
      longitude: -78.1,
    },
    {
      name: 'Awajún',
      isoCode: 'agr',
      family: 'Jivaroan',
      region: 'Peru',
      l1Speakers: '~55,000',
      status: 'vulnerable',
      surveyStatus: 'not_started',
      latitude: -5.2,
      longitude: -78.2,
    },
  ]);

  // Physical units: nested box -> inner envelope, per the brief's "boxes within boxes" case.
  const boxA = await PhysicalUnit.create({
    referenceNumber: 'IAI-PE-001',
    description: 'Box A — mixed Quechua/Shuar field notes',
    collectionRef: collection._id,
    archive: archive._id,
    currentLocation: 'IAI Berlin, Reading Room shelf 12',
  });
  const envelopeA1 = await PhysicalUnit.create({
    referenceNumber: 'IAI-PE-001-E1',
    description: 'Envelope 1 — Quechua wordlist fragment',
    parent: boxA._id,
    collectionRef: collection._id,
    archive: archive._id,
  });
  const boxB = await PhysicalUnit.create({
    referenceNumber: 'IAI-PE-002',
    description: 'Box B — continuation of Quechua wordlist',
    collectionRef: collection._id,
    archive: archive._id,
    currentLocation: 'IAI Berlin, Reading Room shelf 12',
  });

  const quechuaEntry = await Entry.create({
    title: 'Southern Quechua wordlist',
    discipline: 'linguistics',
    language: quechua._id,
    collectionRef: collection._id,
    visibility: 'public',
  });
  const shuarEntry = await Entry.create({
    title: 'Shuar grammar sketch',
    discipline: 'linguistics',
    language: shuar._id,
    collectionRef: collection._id,
    visibility: 'public',
  });

  // This item spans two physical units (boxA's envelope + boxB) — the case the
  // item<->physical_unit join collection exists to handle.
  const quechuaItem = await IntellectualItem.create({
    title: 'Quechua wordlist, A-M',
    type: 'wordlist',
    entry: quechuaEntry._id,
    language: quechua._id,
    isOriginalWork: true,
    hostedHere: true,
    completeness: 'partial',
    scanPriority: 'necessary',
    visibility: 'public',
  });
  const shuarItem = await IntellectualItem.create({
    title: 'Shuar grammar, chapters 1-3',
    type: 'grammar',
    entry: shuarEntry._id,
    language: shuar._id,
    isOriginalWork: true,
    hostedHere: false,
    externalLink: 'https://example.org/shuar-grammar',
    completeness: 'stub',
    scanPriority: 'uncertain',
    visibility: 'public',
  });

  // Dated movement history, mirroring the client's own archive-visit log
  // (e.g. "present Dec 2025, absent Jul 2026").
  await LocationLog.create([
    { physicalUnit: boxA._id, action: 'Seen at IAI Berlin, Reading Room shelf 12', observedAt: new Date('2025-12-10') },
    { physicalUnit: boxA._id, action: 'Moved to conservation for rebinding', observedAt: new Date('2026-03-15') },
    { physicalUnit: boxA._id, action: 'Returned to Reading Room shelf 12', observedAt: new Date('2026-07-01') },
  ]);

  await ItemPhysicalUnit.create([
    { item: quechuaItem._id, physicalUnit: envelopeA1._id, notes: 'First half of wordlist (A-F)' },
    { item: quechuaItem._id, physicalUnit: boxB._id, notes: 'Second half of wordlist (G-M)' },
  ]);

  await Scan.create({
    item: quechuaItem._id,
    filePath: '/placeholder-scans/quechua-wordlist-p1.jpg',
    isRepresentative: true,
    visibility: 'public',
  });

  const adminPasswordHash = await bcrypt.hash('admin1234', 10);
  const admin = await User.create({
    name: 'Portal Admin',
    email: 'admin@example.com',
    passwordHash: adminPasswordHash,
    role: 'admin',
    verified: true,
    verifiedAs: 'researcher',
  });

  const researcherPasswordHash = await bcrypt.hash('researcher1234', 10);
  await User.create({
    name: 'Sample Researcher',
    email: 'researcher@example.com',
    passwordHash: researcherPasswordHash,
    role: 'verified',
    verified: true,
    verifiedAs: 'researcher',
  });

  await Comment.create({
    user: admin._id,
    item: quechuaItem._id,
    identityTag: 'researcher',
    content: 'The handwriting on p.1 looks like it reads "mayu" (river) — worth double-checking.',
    status: 'approved',
  });
  await Comment.create({
    item: shuarItem._id,
    identityTag: 'community member',
    content: 'This looks related to a wordlist my grandmother mentioned — can we get in touch about it?',
    status: 'pending',
  });

  console.log('Seed complete.');
  console.log('Admin login: admin@example.com / admin1234');
  console.log('Languages seeded:', [quechua, shuar, awajun].map((l) => l.name).join(', '));

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
