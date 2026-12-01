const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    brand: {
      type: String,
      default: "GlowNest",
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    originalPrice: {
      type: Number,
      required: [true, "Original price is required"],
      min: [0, "Original price cannot be negative"],
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (arr) {
          return arr.length > 0;
        },
        message: "At least one image is required",
      },
    },
    skinType: {
      type: [String],
      enum: ["Oily", "Dry", "Combination", "Sensitive", "Normal"],
      default: ["Normal"],
    },
    ingredients: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    usageInstructions: {
      type: String,
      default: "Use as directed on the product label.",
      trim: true,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    stock: {
      type: Number,
      required: [true, "Stock quantity is required"],
      min: [0, "Stock cannot be negative"],
      default: 0,
    },
    deliveryCharge: {
      type: Number,
      default: 0,
      min: [0, "Delivery charge cannot be negative"],
    },
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["Active", "Draft", "Archived"],
      default: "Active",
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    bestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Import metadata
    importSource: {
      type: String,
      trim: true,
    },
    importedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Auto-calculate discount percentage
productSchema.pre("save", function () {
  if (this.originalPrice > this.price) {
    this.discount = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  } else {
    this.discount = 0;
  }
});

// Auto-generate slug and SKU if not provided (must run before validation)
productSchema.pre("validate", function () {
  if ((!this.slug || this.isModified("name")) && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  if (!this.sku) {
    this.sku = `GN-${Date.now().toString().slice(-6)}`;
  }
});


// Method to convert to frontend format
productSchema.methods.toClientJSON = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    slug: this.slug,
    category: this.category,
    description: this.description,
    price: this.price,
    originalPrice: this.originalPrice,
    discount: this.discount,
    images: this.images,
    skinType: this.skinType,
    ingredients: this.ingredients,
    benefits: this.benefits,
    rating: this.rating,
    reviewsCount: this.reviewsCount,
    stock: this.stock,
    deliveryCharge: this.deliveryCharge ?? 0,
    featured: this.featured,
    bestSeller: this.bestSeller,
    createdAt: this.createdAt?.toISOString() || new Date().toISOString(),
  };
};

// Indexes for performance
productSchema.index({ name: "text", description: "text" });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ status: 1, featured: 1, bestSeller: 1 });

// Export model (avoid duplicate model compilation)
module.exports = mongoose.models.Product || mongoose.model("Product", productSchema);
