// Quick test to verify product creation API works
require('dotenv').config();
const mongoose = require('mongoose');

// Clear all models to avoid stale middleware
mongoose.models = {};
mongoose.modelSchemas = {};

const Product = require('../models/Product');

async function testCreate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const testProduct = {
      name: 'Test Product - Please Delete',
      slug: 'test-product-delete-me',
      category: 'Serums',
      description: 'This is a test product to verify creation works',
      brand: 'Test Brand',
      price: 100,
      originalPrice: 150,
      discount: 33,
      stock: 10,
      sku: 'TEST-001',
      images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80'],
      skinType: ['Normal'],
      ingredients: ['Test Ingredient'],
      benefits: ['Test Benefit'],
      usageInstructions: 'Test usage',
      status: 'Active',
      featured: false,
      bestSeller: false
    };

    console.log('Creating test product...\n');
    const product = await Product.create(testProduct);
    
    console.log('✅ Product created successfully!');
    console.log('ID:', product._id);
    console.log('Name:', product.name);
    console.log('SKU:', product.sku);
    
    // Clean up - delete the test product
    await Product.findByIdAndDelete(product._id);
    console.log('\n✅ Test product deleted');
    
    // Count total products
    const count = await Product.countDocuments({ status: 'Active' });
    console.log(`\nTotal Active products: ${count}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testCreate();
