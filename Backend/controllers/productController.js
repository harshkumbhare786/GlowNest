const Product = require("../models/Product");
const { uploadBufferToCloudinary } = require("../config/cloudinary");

// @route   GET /api/products
// @desc    Get all products (with filters)
// @access  Public
exports.getAllProducts = async (req, res) => {
  try {
    const {
      category,
      skinType,
      minPrice,
      maxPrice,
      inStock,
      onSale,
      featured,
      search,
      sort = "-createdAt",
      limit = 100,
      page = 1,
    } = req.query;

    const query = { status: "Active" };

    // Filters
    if (category) query.category = category;
    if (skinType) query.skinType = { $in: Array.isArray(skinType) ? skinType : [skinType] };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (inStock === "true") query.stock = { $gt: 0 };
    if (onSale === "true") query.discount = { $gt: 0 };
    if (featured) query.featured = featured === "true";
    if (search) query.$text = { $search: search };

    const products = await Product.find(query)
      .sort(sort)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Product.countDocuments(query);

    res.json({
      products: products.map((p) => p.toClientJSON()),
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (error) {
    console.error("Get products error:", error);
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
};

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || product.status === "Archived") {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product.toClientJSON());
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({ message: "Failed to fetch product", error: error.message });
  }
};

// @route   GET /api/products/slug/:slug
// @desc    Get single product by slug
// @access  Public
exports.getProductBySlug = async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, status: "Active" });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product.toClientJSON());
  } catch (error) {
    console.error("Get product by slug error:", error);
    res.status(500).json({ message: "Failed to fetch product", error: error.message });
  }
};

// @route   POST /api/products
// @desc    Create new product (Admin only)
// @access  Private/Admin
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      brand,
      price,
      originalPrice,
      images,
      skinType,
      ingredients,
      benefits,
      usageInstructions,
      stock,
      deliveryCharge,
      sku,
      status,
      featured,
      bestSeller,
      rating,
      reviewsCount,
    } = req.body;

    // Check for duplicate SKU
    const existingSku = await Product.findOne({ sku: sku?.toUpperCase() });
    if (existingSku) {
      return res.status(400).json({ message: `Product with SKU ${sku} already exists` });
    }

    const product = new Product({
      name,
      category,
      description,
      brand: brand || "GlowNest",
      price: Number(price),
      originalPrice: Number(originalPrice),
      images: images || [],
      skinType: skinType || ["Normal"],
      ingredients: ingredients || [],
      benefits: benefits || [],
      usageInstructions: usageInstructions || "Use as directed.",
      stock: Number(stock) || 0,
      deliveryCharge: Math.max(0, Number(deliveryCharge) || 0),
      sku: sku?.toUpperCase(),
      status: status || "Active",
      featured: featured === true,
      bestSeller: bestSeller === true,
      rating: rating ? Number(rating) : 4.5,
      reviewsCount: reviewsCount ? Number(reviewsCount) : 0,
    });

    await product.save();
    res.status(201).json({ message: "Product created successfully", product: product.toClientJSON() });
  } catch (error) {
    console.error("Create product error:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Product with this SKU or slug already exists" });
    }
    res.status(500).json({ message: "Failed to create product", error: error.message });
  }
};

// @route   PUT /api/products/:id
// @desc    Update product (Admin only)
// @access  Private/Admin
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check SKU uniqueness if changing
    if (req.body.sku && req.body.sku !== product.sku) {
      const existingSku = await Product.findOne({ sku: req.body.sku.toUpperCase() });
      if (existingSku) {
        return res.status(400).json({ message: `Product with SKU ${req.body.sku} already exists` });
      }
    }

    // Update fields
    const allowedUpdates = [
      "name",
      "category",
      "description",
      "brand",
      "price",
      "originalPrice",
      "images",
      "skinType",
      "ingredients",
      "benefits",
      "usageInstructions",
      "stock",
      "deliveryCharge",
      "sku",
      "status",
      "featured",
      "bestSeller",
      "rating",
      "reviewsCount",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    await product.save();
    res.json({ message: "Product updated successfully", product: product.toClientJSON() });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(500).json({ message: "Failed to update product", error: error.message });
  }
};

// @route   DELETE /api/products/:id
// @desc    Delete product (Admin only)
// @access  Private/Admin
exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({ message: "Failed to delete product", error: error.message });
  }
};

// @route   POST /api/products/bulk
// @desc    Bulk create products (Admin only)
// @access  Private/Admin
exports.bulkCreateProducts = async (req, res) => {
  try {
    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Products array is required" });
    }

    const results = {
      success: [],
      failed: [],
      skipped: [],
    };

    for (const productData of products) {
      try {
        // Check for duplicate SKU
        if (productData.sku) {
          const existing = await Product.findOne({ sku: productData.sku.toUpperCase() });
          if (existing) {
            results.skipped.push({
              sku: productData.sku,
              name: productData.name,
              reason: "SKU already exists",
            });
            continue;
          }
        }

        const product = new Product({
          ...productData,
          sku: productData.sku?.toUpperCase(),
          price: Number(productData.price),
          originalPrice: Number(productData.originalPrice),
          stock: Number(productData.stock) || 0,
          rating: productData.rating ? Number(productData.rating) : 4.5,
          reviewsCount: productData.reviewsCount ? Number(productData.reviewsCount) : 0,
          importedAt: new Date(),
        });

        await product.save();
        results.success.push({
          id: product._id.toString(),
          name: product.name,
          sku: product.sku,
        });
      } catch (error) {
        results.failed.push({
          name: productData.name || "Unknown",
          sku: productData.sku || "N/A",
          reason: error.message,
        });
      }
    }

    res.json({
      message: `Bulk import completed: ${results.success.length} succeeded, ${results.failed.length} failed, ${results.skipped.length} skipped`,
      results,
    });
  } catch (error) {
    console.error("Bulk create products error:", error);
    res.status(500).json({ message: "Failed to bulk create products", error: error.message });
  }
};

// @route   POST /api/products/upload-image
// @desc    Upload product image to Cloudinary
// @access  Private/Admin
exports.uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: "glownest/products",
      transformation: [{ width: 800, height: 1000, crop: "limit", quality: "auto", fetch_format: "auto" }],
    });

    res.json({
      message: "Image uploaded successfully",
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error("Upload image error:", error);
    res.status(500).json({ message: "Failed to upload image", error: error.message });
  }
};

module.exports = exports;
