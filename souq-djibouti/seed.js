const mongoose = require('mongoose');
require('dotenv').config({ path: './backend/.env' });
const Listing = require('./backend/models/Listing');

const categories = ['cars', 'realestate', 'furniture', 'books', 'jobs', 'electronics', 'fashion', 'other'];
const locations = ['Djibouti City', 'Ali Sabieh', 'Dikhil', 'Tadjourah', 'Obock', 'Arta'];

function fake(i) {
  const category = categories[i % categories.length];
  return {
    category,
    title: `${category.toUpperCase()} annonce ${i + 1}`,
    description: `Annonce locale à ${locations[i % locations.length]} pour PLACERAMBO. Très bon état, prix négociable.`,
    price: category === 'jobs' || i % 3 === 0 ? null : 10000 + i * 4500,
    currency: 'DJF',
    condition: ['New', 'Used — Like New', 'Used — Good', 'N/A'][i % 4],
    location: locations[i % locations.length],
    images: [`https://picsum.photos/seed/djibouti-${i}/800/450`],
    phone: `+253 77 1${i % 10} 2${(i + 3) % 10} 3${(i + 6) % 10}`,
    whatsapp: `+253 77 1${i % 10} 2${(i + 3) % 10} 3${(i + 6) % 10}`,
    extraFields: { note: 'Données de démonstration' },
    status: 'active',
    views: Math.floor(Math.random() * 250),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - i * 3600 * 1000)
  };
}

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/placerambo');
  await Listing.deleteMany({});
  await Listing.insertMany(Array.from({ length: 20 }, (_, i) => fake(i)));
  console.log('Seeded 20 listings');
  await mongoose.disconnect();
})();
