# GlowNest - Complete Data Storage Guide

## 📦 Where Everything Is Stored

### 1. **Product Images** 🖼️

**Storage:** Cloudinary CDN (Cloud Storage)

**Your Cloudinary Account:**
- **Cloud Name:** `dsmugdmvw`
- **Dashboard:** https://console.cloudinary.com/console

**How It Works:**
```
Admin Panel → Upload Image 
    ↓
Image uploaded to your Backend API
    ↓
Backend saves to Cloudinary (folder: glownest/products)
    ↓
Cloudinary returns a permanent URL
    ↓
URL saved in MongoDB as part of product data
```

**Example Image URL:**
```
https://res.cloudinary.com/dsmugdmvw/image/upload/v1234567890/glownest/products/abc123.jpg
```

**Image Storage Path:**
- `/glownest/products/` - Product images
- `/glownest/images/` - Other images (avatars, etc.)

**Benefits:**
- ✅ Fast CDN delivery worldwide
- ✅ Automatic image optimization
- ✅ No storage on your server
- ✅ Free tier: 25GB storage + 25GB bandwidth/month

---

### 2. **Product Data** 📋

**Storage:** MongoDB Atlas (Cloud Database)

**Your MongoDB:**
- **Connection:** `mongodb+srv://kumbhareharsh786_db_user:***@cluster0.diotqwc.mongodb.net/glownest`
- **Database Name:** `glownest`
- **Collection:** `products`
- **Dashboard:** https://cloud.mongodb.com

**What's Stored:**
```json
{
  "_id": "6b0ed4ebd65298f1f8b71d52",
  "name": "Pixi Glow Tonic Serum",
  "slug": "pixi-glow-tonic-serum",
  "category": "Serums",
  "description": "Gently exfoliates...",
  "brand": "Pixi Glow",
  "price": 2000,
  "originalPrice": 2699,
  "discount": 26,
  "stock": 25,
  "sku": "QN-SER-491",
  "images": [
    "https://res.cloudinary.com/dsmugdmvw/image/upload/v1738056850/glownest/products/xm6t6rcnyzv2pvuiildi.webp"
  ],
  "skinType": ["Oily", "Combination"],
  "ingredients": ["Glycolic Acid", "Aloe Vera"],
  "benefits": ["Exfoliates", "Brightens"],
  "usageInstructions": "Apply to cleansed skin...",
  "rating": 4.5,
  "reviewsCount": 128,
  "status": "Active",
  "featured": false,
  "bestSeller": false,
  "createdAt": "2025-01-28T10:30:00.000Z",
  "updatedAt": "2025-01-28T10:30:00.000Z"
}
```

**Other Collections:**
- `users` - Customer accounts
- `orders` - Order history
- `products` - Product catalog

---

### 3. **User Data** 👤

**Storage:** MongoDB Atlas

**What's Stored:**
- User accounts (name, email, phone, role)
- Password hashes (bcrypt encrypted)
- Shopping cart
- Wishlist
- Saved addresses
- Order history

**Admin Users:**
- Role: `admin`
- Email: `kumbhareharsh786@gmail.com`
- Login: Google Sign-In + Access Key (`Harsh12`)

---

### 4. **Orders** 🛒

**Storage:** MongoDB Atlas

**Collection:** `orders`

**What's Stored:**
```json
{
  "_id": "ord_1738056850",
  "userId": "user_id_here",
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  },
  "items": [
    {
      "productId": "6b0ed4ebd65298f1f8b71d52",
      "name": "Pixi Glow Tonic Serum",
      "image": "https://...",
      "price": 2000,
      "quantity": 1
    }
  ],
  "address": { ... },
  "subtotal": 2000,
  "discount": 0,
  "shipping": 0,
  "total": 2000,
  "status": "Confirmed",
  "paymentMethod": "Online payment",
  "createdAt": "2025-01-28T10:30:00.000Z"
}
```

---

### 5. **LocalStorage (Browser Only)** 💾

**Storage:** User's Browser

**What's Stored:**
- Admin panel metadata (temporary)
- Authentication tokens
- Recently viewed products
- Shipping settings cache

**Important:**
- ❌ NOT synced across devices
- ❌ Cleared when browser data is cleared
- ✅ Used only for caching and UI state

**Keys:**
```javascript
glownest.token           // JWT auth token
glownest.admin.token     // Admin JWT token
glownest.cart            // Cart items (synced to MongoDB when logged in)
glownest.wishlist        // Wishlist (synced to MongoDB when logged in)
glownest.products        // Product cache
glownest.recent          // Recently viewed
```

---

## 🔄 Complete Data Flow: Adding a Product

### Step-by-Step:

1. **Admin uploads product image:**
   ```
   Admin Panel (Browser)
   → Upload file via /api/upload/images
   → Backend receives file
   → Backend uploads to Cloudinary
   → Cloudinary returns URL: https://res.cloudinary.com/dsmugdmvw/...
   ```

2. **Admin fills product form:**
   ```
   Name: "Vitamin C Serum"
   Price: ₹500
   Images: [cloudinary_url_1, cloudinary_url_2]
   Description: "..."
   Stock: 25
   ```

3. **Admin clicks "Save":**
   ```
   Frontend → POST /api/products
   Backend → Validates data
   Backend → Saves to MongoDB
   MongoDB → Returns saved product with ID
   Frontend → Updates UI
   ```

4. **Customer views shop page:**
   ```
   Shop Page loads
   → GET /api/products
   → Backend fetches from MongoDB
   → Returns products with Cloudinary image URLs
   → Frontend displays products
   → Browser loads images from Cloudinary CDN
   ```

---

## 🌐 Production vs Local

### Production (Live Website):
| Component | Storage Location |
|-----------|-----------------|
| **Frontend** | Vercel (https://glow-nest-phi.vercel.app) |
| **Backend API** | Render (https://glownest-9s6r.onrender.com) |
| **Database** | MongoDB Atlas (Cloud) |
| **Images** | Cloudinary (Cloud) |
| **Environment Variables** | Render Dashboard |

### Local Development:
| Component | Storage Location |
|-----------|-----------------|
| **Frontend** | localhost:5173 |
| **Backend API** | localhost:5000 |
| **Database** | Same MongoDB Atlas (shared) |
| **Images** | Same Cloudinary (shared) |
| **Environment Variables** | Backend/.env file |

---

## 📊 Storage Limits

### Cloudinary Free Tier:
- ✅ 25 GB storage
- ✅ 25 GB bandwidth/month
- ✅ 25,000 transformations/month
- ⚠️ Upgrade when you exceed limits

### MongoDB Atlas Free Tier (M0):
- ✅ 512 MB storage
- ✅ Unlimited connections
- ⚠️ ~5,000 products max (depending on data size)

### Render Free Tier:
- ✅ 750 hours/month
- ⚠️ Sleeps after 15 min inactivity
- ⚠️ Cold start delay (~30-50 seconds)

---

## 🔐 Security

### Sensitive Data (NEVER commit to GitHub):
- ❌ `Backend/.env` file
- ❌ MongoDB connection string
- ❌ Cloudinary API credentials
- ❌ SMTP passwords
- ❌ Razorpay keys
- ❌ JWT secrets

### Safe to Commit:
- ✅ All code files
- ✅ Seed scripts (without credentials)
- ✅ Documentation
- ✅ Frontend environment variables (public)

---

## 🛠️ Backup & Recovery

### To Backup MongoDB:
```bash
# Using MongoDB Atlas Dashboard:
1. Go to https://cloud.mongodb.com
2. Clusters → Browse Collections
3. Export data as JSON

# Or use mongoexport:
mongoexport --uri="mongodb+srv://..." --collection=products --out=products_backup.json
```

### To Backup Cloudinary Images:
```bash
# Cloudinary keeps all images permanently
# Access via: https://console.cloudinary.com/console
# Download individually or use Cloudinary API
```

---

## 📝 Summary

**Images:** Cloudinary (dsmugdmvw) → CDN URLs  
**Products:** MongoDB Atlas → `products` collection  
**Orders:** MongoDB Atlas → `orders` collection  
**Users:** MongoDB Atlas → `users` collection  
**Cache:** Browser localStorage (temporary)  

**All data is in the cloud** - nothing stored on Render or Vercel servers except temporary runtime data.
