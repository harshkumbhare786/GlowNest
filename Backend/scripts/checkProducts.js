require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

async function checkProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    // Get all products with status Active
    const activeProducts = await Product.find({ status: 'Active' });
    console.log(`Total Active products: ${activeProducts.length}\n`);

    // Get products in Serums category
    const serums = await Product.find({ category: 'Serums', status: 'Active' });
    console.log(`Serums (Active): ${serums.length}\n`);

    // List all products
    console.log('All Active Products:');
    console.log('===================');
    activeProducts.forEach((p, i) => {
      console.log(`${i + 1}. ${p.name}`);
      console.log(`   SKU: ${p.sku}`);
      console.log(`   Category: ${p.category}`);
      console.log(`   Status: ${p.status}`);
      console.log(`   Stock: ${p.stock}`);
      console.log(`   ID: ${p._id}`);
      console.log('');
    });

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkProducts();
