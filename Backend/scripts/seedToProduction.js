// Script to seed products to production MongoDB via API
// Run this after products are saved locally to sync them to production

const axios = require('axios');

const API_BASE_URL = 'https://glownest-9s6r.onrender.com';  // Your Render backend URL
const ADMIN_EMAIL = 'admin@glownest.com';  // Update with your admin email (don't commit real email)
const ADMIN_PASSWORD = 'your-admin-password';  // Update with your admin password (don't commit real password)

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
    images: ['https://res.cloudinary.com/dtddtyuzs/image/upload/v1738056850/product-images/xm6t6rcnyzv2pvuiildi.webp'],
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
    images: ['https://res.cloudinary.com/dtddtyuzs/image/upload/v1738056909/product-images/vk0l1h4ihhwjx5qnxofu.webp'],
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
    images: ['https://res.cloudinary.com/dtddtyuzs/image/upload/v1738056996/product-images/j1f9ojj0m0wfhjltvn2h.jpg'],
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
    images: ['https://res.cloudinary.com/dtddtyuzs/image/upload/v1738057032/product-images/e4vqcnxhqyutcbdqqglm.webp'],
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

async function seedToProduction() {
  try {
    console.log('🔐 Logging in as admin...\n');
    
    // Login as admin
    const loginResponse = await axios.post(`${API_BASE_URL}/api/admin/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });

    const token = loginResponse.data.token;
    console.log('✅ Logged in successfully\n');

    // Create each product
    console.log('📦 Creating products...\n');
    let successCount = 0;
    let failCount = 0;

    for (const product of productsToSeed) {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/api/products`,
          product,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
        console.log(`✅ Created: ${product.name}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Failed to create ${product.name}:`, error.response?.data?.message || error.message);
        failCount++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Success: ${successCount}`);
    console.log(`   ❌ Failed: ${failCount}`);

  } catch (error) {
    console.error('❌ Error:', error.response?.data?.message || error.message);
    console.log('\n💡 Make sure to update ADMIN_EMAIL and ADMIN_PASSWORD in this script');
  }
}

seedToProduction();
