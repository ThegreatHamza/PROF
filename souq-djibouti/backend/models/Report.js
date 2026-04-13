const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    reason: {
      type: String,
      required: true,
      enum: ['Scam', 'Fake item', 'Inappropriate content', 'Wrong category', 'Other']
    }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Report', reportSchema);
