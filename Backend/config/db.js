const mongoose = require("mongoose");

let isConnected = false;

async function connectDB() {
  if (mongoose.connection.readyState === 1 || isConnected) {
    return;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not defined in Backend/.env");
  }

  await mongoose.connect(uri);
  isConnected = true;
  console.log("MongoDB connected");
}

module.exports = connectDB;
