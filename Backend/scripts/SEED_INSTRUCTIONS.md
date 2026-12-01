# How to Seed Products to Production

## Problem
Your admin panel stores products in browser localStorage, but your shop page fetches from MongoDB. The MongoDB database (both local and production) is currently empty.

## Solution
Run the seed script against the **production MongoDB** (the same one Render uses).

## Steps

### Option 1: Direct MongoDB Seed (Recommended)

1. Get your production MongoDB connection string from Render:
   - Go to your Render dashboard
   - Open your Backend service
   - Go to Environment tab
   - Copy the `MONGO_URI` value

2. Run the seed script with production URI:
   ```bash
   cd Backend
   MONGO_URI="your-production-mongo-uri-here" node scripts/seedProductsFromFile.js
   ```

### Option 2: Via Admin API

1. Create an admin account on production:
   - Go to https://glow-nest-phi.vercel.app/admin/login
   - Register a new admin account

2. Update the script `scripts/seedToProduction.js`:
   - Change `ADMIN_EMAIL` and `ADMIN_PASSWORD`
   - Make sure `API_BASE_URL` matches your Render backend

3. Run:
   ```bash
   cd Backend
   npm install axios  # if not already installed
   node scripts/seedToProduction.js
   ```

### Option 3: Use Product Import UI

1. Go to https://glow-nest-phi.vercel.app/admin/product-import
2. Use the CSV upload or URL scraper to add products
3. This will save directly to MongoDB via the API

## Verify

After seeding, check:
1. Shop page should show all 4 products: https://glow-nest-phi.vercel.app/shop
2. Products API: https://glownest-backend.onrender.com/api/products

## Current Products to Seed

1. Pixi Glow Tonic Serum - ₹2,000 (SKU: QN-SER-491)
2. Indulekha Bringha Hair Serum - ₹460 (SKU: QN-SER-500)  
3. Pilgrim Vitamin C Serum - ₹21 (SKU: QN-SER-105)
4. L'Oreal Paris Revitalift - ₹21 (SKU: QN-SER-862)
