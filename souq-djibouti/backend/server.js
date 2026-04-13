const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();

const listingsRoutes = require('./routes/listings');
const adminRoutes = require('./routes/admin');
const Listing = require('./models/Listing');

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

app.use('/api/listings', listingsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/search', (req, res, next) => {
  req.url = `/search?${new URLSearchParams(req.query).toString()}`;
  listingsRoutes(req, res, next);
});

app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/api/expire/run', async (_req, res) => {
  const result = await Listing.updateMany(
    { expiresAt: { $lte: new Date() }, status: { $ne: 'expired' } },
    { $set: { status: 'expired' } }
  );
  res.json({ expiredUpdated: result.modifiedCount });
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/category/')) return res.sendFile(path.join(__dirname, '../frontend/pages/category.html'));
  if (req.path.startsWith('/listing/')) return res.sendFile(path.join(__dirname, '../frontend/pages/listing.html'));
  if (req.path.startsWith('/search')) return res.sendFile(path.join(__dirname, '../frontend/pages/search.html'));
  if (req.path === '/post') return res.sendFile(path.join(__dirname, '../frontend/pages/post.html'));
  if (req.path === '/admin') return res.sendFile(path.join(__dirname, '../frontend/pages/admin.html'));
  return res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const PORT = process.env.PORT || 4000;

mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placerambo')
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Mongo connection failed', error.message);
    process.exit(1);
  });
