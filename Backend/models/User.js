const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    house: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pin: { type: String, required: true, trim: true },
  },
  { _id: true },
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    provider: {
      type: String,
      enum: ["email", "google"],
      default: "email",
    },
    firebaseUid: {
      type: String,
      sparse: true,
    },
    avatar: {
      type: String,
    },
    avatarPublicId: {
      type: String,
    },
    resetOtpHash: {
      type: String,
      select: false,
    },
    resetOtpExpiresAt: {
      type: Date,
      select: false,
    },
    resetOtpAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
    addresses: {
      type: [addressSchema],
      default: [],
    },
    cart: {
      type: [
        {
          productId: { type: String, required: true, trim: true },
          quantity: { type: Number, required: true, min: 1 },
        },
      ],
      default: [],
    },
    wishlist: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

userSchema.methods.toClientJSON = function toClientJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone || "",
    role: this.role,
    provider: this.provider,
    ...(this.avatar ? { avatar: this.avatar } : {}),
    addresses: (this.addresses || []).map((addr) => ({
      id: addr._id.toString(),
      house: addr.house,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pin: addr.pin,
    })),
    cart: (this.cart || []).map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
    wishlist: Array.isArray(this.wishlist) ? this.wishlist : [],
  };
};

module.exports = mongoose.model("User", userSchema);
