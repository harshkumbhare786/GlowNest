const mongoose = require("mongoose");

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "default",
      unique: true,
      index: true,
    },
    shipping: {
      enabled: { type: Boolean, default: false },
      freeShippingThreshold: { type: Number, default: 1499, min: 0 },
      standardFee: { type: Number, default: 99, min: 0 },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("StoreSettings", storeSettingsSchema);
