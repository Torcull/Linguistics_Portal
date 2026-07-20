import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { attachUser } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import Archive from './models/Archive.js';
import Estate from './models/Estate.js';
import Collection from './models/Collection.js';
import authRoutes from './routes/authRoutes.js';
import { simpleCrudRoutes } from './routes/simpleCrudRoutes.js';
import languageRoutes from './routes/languageRoutes.js';
import physicalUnitRoutes from './routes/physicalUnitRoutes.js';
import entryRoutes from './routes/entryRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import commentRoutes from './routes/commentRoutes.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
// Raised from the 100kb default — CSV imports (Section 9 spreadsheet import) are sent as JSON text.
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());
app.use(attachUser);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/archives', simpleCrudRoutes(Archive));
app.use('/api/estates', simpleCrudRoutes(Estate));
app.use('/api/collections', simpleCrudRoutes(Collection));
app.use('/api/languages', languageRoutes);
app.use('/api/physical-units', physicalUnitRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/comments', commentRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });
