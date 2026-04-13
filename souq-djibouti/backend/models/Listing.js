const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: [
        'cars',
        'realestate',
        'furniture',
        'books',
        'jobs',
        'electronics',
        'fashion',
        'other'
      ],
      index: true
    },
    title: { type: String, required: true, maxlength: 80, index: 'text' },
    description: { type: String, required: true, maxlength: 500, index: 'text' },
    price: { type: Number, default: null },
    currency: { type: String, default: 'DJF' },
    condition: { type: String, default: null },
    location: { type: String, required: true, index: 'text' },
    images: { type: [String], required: true, validate: [(v) => v.length > 0 && v.length <= 5, '1-5 images required'] },
    phone: { type: String, required: true },
    whatsapp: { type: String, default: null },
    extraFields: { type: Object, default: {} },
    status: { type: String, enum: ['active', 'hidden', 'reported', 'expired'], default: 'active', index: true },
    views: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, index: true },
    deleteToken: { type: String }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

listingSchema.index({ title: 'text', description: 'text', location: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
