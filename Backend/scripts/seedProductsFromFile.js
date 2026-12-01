require('dotenv').config();
const mongoose = require('mongoose');

// Your 4 products from the admin panel
// Using high-quality product images from reliable CDN sources
const productsToSeed = [
  {
    name: 'Pixi Glow Tonic Serum with 5% Glycolic Acid, 30ml',
    slug: 'pixi-glow-tonic-serum-with-5-glycolic-acid-30ml',
    category: 'Serums',
    description: 'Gently exfoliates and brightens skin with glycolic acid for a radiant glow.',
    brand: 'Pixi Glow',
    price: 2000,
    originalPrice: 2699,
    discount: 26,
    stock: 25,
    deliveryCharge: 0,
    sku: 'QN-SER-491',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'],
    skinType: ['Oily', 'Combination', 'Normal'],
    ingredients: ['Glycolic Acid', 'Aloe Vera', 'Ginseng'],
    benefits: ['Exfoliates gently', 'Brightens skin tone', 'Improves texture'],
    usageInstructions: 'Apply to cleansed skin with a cotton pad. Use in the evening.',
    rating: 4.5,
    reviewsCount: 128,
    status: 'Active',
    featured: false,
    bestSeller: false
  },
  {
    name: 'Indulekha Bringha Hair Growth Treatment Scalp Serum with Bringha, Rosemary and Amla for Hair Growth',
    slug: 'indulekha-bringha-hair-growth-treatment-scalp-serum-with-bringha-rosemary-and-amla-for-hair-growth',
    category: 'Serums',
    description: 'Ayurvedic hair growth serum enriched with Bringha, Rosemary, and Amla to promote healthy hair.',
    brand: 'Indulekha',
    price: 460,
    originalPrice: 560,
    discount: 18,
    stock: 25,
    deliveryCharge: 0,
    sku: 'QN-SER-500',
    images: ['https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=600&q=80'],
    skinType: ['Normal', 'Dry'],
    ingredients: ['Bringha', 'Rosemary', 'Amla', 'Coconut Oil'],
    benefits: ['Promotes hair growth', 'Strengthens roots', 'Reduces hair fall'],
    usageInstructions: 'Apply to scalp and massage gently. Leave overnight for best results.',
    rating: 4.6,
    reviewsCount: 256,
    status: 'Active',
    featured: false,
    bestSeller: true
  },
  {
    name: 'Pilgrim 10% Vitamin C Face Serum for Glowing Skin with Niacinamide',
    slug: 'pilgrim-10-vitamin-c-face-serum-for-glowing-skin-with-niacinamide',
    category: 'Serums',
    description: 'Powerful Vitamin C serum with Niacinamide for brighter, more radiant skin.',
    brand: 'Pilgrim',
    price: 21,
    originalPrice: 199,
    discount: 99,
    stock: 24,
    deliveryCharge: 0,
    sku: 'QN-SER-105',
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'],
    skinType: ['All types', 'Oily', 'Combination'],
    ingredients: ['Vitamin C', 'Niacinamide', 'Hyaluronic Acid'],
    benefits: ['Brightens complexion', 'Fades dark spots', 'Evens skin tone'],
    usageInstructions: 'Apply 2-3 drops on cleansed face. Follow with moisturizer.',
    rating: 4.7,
    reviewsCount: 412,
    status: 'Active',
    featured: true,
    bestSeller: true
  },
  {
    name: "L'Oreal Paris Revitalift Serum",
    slug: 'loreal-paris-revitalift-serum',
    category: 'Serums',
    description: 'Anti-aging serum with hyaluronic acid for plumper, younger-looking skin.',
    brand: "L'Oreal Paris",
    price: 21,
    originalPrice: 199,
    discount: 90,
    stock: 23,
    deliveryCharge: 0,
    sku: 'QN-SER-862',
    images: ['https://images.unsplash.com/photo-1570194065650-d99fb4f8f697?w=600&q=80'],
    skinType: ['Dry', 'Normal', 'Combination'],
    ingredients: ['Hyaluronic Acid', 'Pro-Retinol', 'Vitamin C'],
    benefits: ['Reduces fine lines', 'Plumps skin', 'Improves elasticity'],
    usageInstructions: 'Apply morning and evening to cleansed face before moisturizer.',
    rating: 4.8,
    reviewsCount: 587,
    status: 'Active',
    featured: true,
    bestSeller: false
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const db = mongoose.connection.db;
    const productsCollection = db.collection('products');

    // Clear existing products
    const deleteResult = await productsCollection.deleteMany({});
    console.log(`🗑️  Removed ${deleteResult.deletedCount} existing products\n`);

    // Insert new products with timestamps
    const now = new Date();
    const productsWithTimestamps = productsToSeed.map(p => ({
      ...p,
      createdAt: now,
      updatedAt: now
    }));
    
    console.log('📦 Inserting products...\n');
    const result = await productsCollection.insertMany(productsWithTimestamps);
    
    console.log(`✅ Inserted ${result.insertedCount} products\n`);

    // Verify
    const count = await productsCollection.countDocuments({ status: 'Active' });
    console.log(`✅ Total Active products in database: ${count}\n`);

    // List products
    const products = await productsCollection.find({ status: 'Active' }).toArray();
    products.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name}`);
      console.log(`   SKU: ${p.sku}`);
      console.log(`   Category: ${p.category}`);
      console.log(`   Stock: ${p.stock}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seedProducts();
