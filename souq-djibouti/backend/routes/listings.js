const express = require('express');
const crypto = require('crypto');
const Listing = require('../models/Listing');
const Report = require('../models/Report');
const upload = require('../middleware/upload');
const { validateListingPayload, parseExtraFields } = require('../utils/validate');

const router = express.Router();
const categoryMap = {
  cars: 'cars',
  realestate: 'realestate',
  furniture: 'furniture',
  books: 'books',
  jobs: 'jobs',
  electronics: 'electronics',
  fashion: 'fashion',
  other: 'other'
};

const ALLOWED_REPORT_REASONS = ['Scam', 'Fake item', 'Inappropriate content', 'Wrong category', 'Other'];

function activeFilter() {
  return { status: { $in: ['active', 'reported'] }, expiresAt: { $gt: new Date() } };
}

function buildSort(sortKey) {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    priceAsc: { price: 1, createdAt: -1 },
    priceDesc: { price: -1, createdAt: -1 }
  };
  return sortMap[sortKey] || sortMap.newest;
}

function buildPagination(req) {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 50);
  return { page, limit, skip: (page - 1) * limit };
}

function buildFilter(req, includeCategory = false) {
  const filter = { ...activeFilter() };
  if (includeCategory) filter.category = categoryMap[req.params.slug] || req.params.slug;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.location) filter.location = req.query.location;
  if (req.query.minPrice) filter.price = { ...(filter.price || {}), $gte: Number(req.query.minPrice) };
  if (req.query.maxPrice) filter.price = { ...(filter.price || {}), $lte: Number(req.query.maxPrice) };
  return filter;
}

router.get('/', async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const filter = buildFilter(req);
  const sort = buildSort(req.query.sort);

  const [items, total] = await Promise.all([
    Listing.find(filter).sort(sort).skip(skip).limit(limit),
    Listing.countDocuments(filter)
  ]);

  res.json({ page, limit, total, totalPages: Math.ceil(total / limit), items });
});

router.get('/category/:slug', async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const filter = buildFilter(req, true);

  const [items, total] = await Promise.all([
    Listing.find(filter).sort(buildSort(req.query.sort)).skip(skip).limit(limit),
    Listing.countDocuments(filter)
  ]);

  res.json({ page, limit, total, totalPages: Math.ceil(total / limit), items });
});

router.get('/search', async (req, res) => {
  const { page, limit, skip } = buildPagination(req);
  const q = (req.query.q || '').trim();
  const filter = buildFilter(req);

  if (q) filter.$text = { $search: q };

  const projection = q ? { score: { $meta: 'textScore' } } : undefined;
  const sort = q ? { score: { $meta: 'textScore' }, createdAt: -1 } : buildSort(req.query.sort);

  const [items, total] = await Promise.all([
    Listing.find(filter, projection).sort(sort).skip(skip).limit(limit),
    Listing.countDocuments(filter)
  ]);

  res.json({ query: q, page, limit, total, totalPages: Math.ceil(total / limit), items });
});

router.get('/:id', async (req, res) => {
  const listing = await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  const expired = listing.expiresAt <= new Date() || listing.status === 'expired';
  res.json({ ...listing.toObject(), expired });
});

router.post('/', upload.array('images', 5), async (req, res) => {
  const { errors, phone, whatsapp } = validateListingPayload(req.body);
  if (!req.files?.length) errors.push('At least 1 image is required');
  if (!req.body.confirmGenuine) errors.push('Genuine declaration is required');
  if (errors.length) return res.status(400).json({ errors });

  const listing = await Listing.create({
    category: req.body.category,
    title: req.body.title,
    description: req.body.description,
    price: req.body.price ? Number(req.body.price) : null,
    currency: 'DJF',
    condition: req.body.condition || null,
    location: req.body.location,
    images: req.files.map((f) => `/uploads/${f.filename}`),
    phone,
    whatsapp: whatsapp || phone,
    extraFields: parseExtraFields(req.body.extraFields),
    status: 'active',
    views: 0,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    deleteToken: crypto.randomBytes(12).toString('hex')
  });

  res.status(201).json({ message: 'Listing published successfully', listing });
});

router.post('/:id/repost', async (req, res) => {
  const original = await Listing.findById(req.params.id);
  if (!original) return res.status(404).json({ error: 'Listing not found' });

  const repost = await Listing.create({
    ...original.toObject(),
    _id: undefined,
    views: 0,
    status: 'active',
    createdAt: undefined,
    updatedAt: undefined,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    deleteToken: crypto.randomBytes(12).toString('hex')
  });

  res.status(201).json({ message: 'Listing reposted', listing: repost });
});

router.post('/:id/report', async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });

  const reason = ALLOWED_REPORT_REASONS.includes(req.body.reason) ? req.body.reason : 'Other';
  await Report.create({ listingId: listing._id, reason });
  if (listing.status === 'active') {
    listing.status = 'reported';
    await listing.save();
  }

  res.json({ message: 'Report submitted' });
});

router.delete('/:id', async (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(401).json({ error: 'Token required' });

  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  if (listing.deleteToken !== token && token !== process.env.ADMIN_SECRET) return res.status(403).json({ error: 'Invalid token' });

  listing.status = 'hidden';
  await listing.save();
  res.json({ message: 'Listing hidden successfully' });
});

module.exports = router;
