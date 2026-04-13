const express = require('express');
const Listing = require('../models/Listing');
const Report = require('../models/Report');

const router = express.Router();

router.use((req, res, next) => {
  const auth = req.headers['x-admin-password'] || req.query.password;
  if (!process.env.ADMIN_SECRET || auth !== process.env.ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

router.get('/stats', async (_req, res) => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const [total, todayCount, popular] = await Promise.all([
    Listing.countDocuments({}),
    Listing.countDocuments({ createdAt: { $gte: today } }),
    Listing.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 1 }])
  ]);
  res.json({ totalListings: total, listingsToday: todayCount, mostPopularCategory: popular[0]?._id || null });
});

router.get('/listings', async (_req, res) => {
  const items = await Listing.find({}).sort({ createdAt: -1 }).limit(200);
  res.json({ items });
});

router.patch('/listings/:id/toggle', async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Not found' });
  listing.status = listing.status === 'hidden' ? 'active' : 'hidden';
  await listing.save();
  res.json({ message: 'Status updated', status: listing.status });
});

router.delete('/listings/:id', async (req, res) => {
  await Listing.findByIdAndDelete(req.params.id);
  res.json({ message: 'Listing deleted' });
});

router.get('/reports', async (_req, res) => {
  const reports = await Report.find({}).sort({ createdAt: -1 }).populate('listingId');
  res.json({ items: reports });
});

module.exports = router;
