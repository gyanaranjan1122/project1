const mongoose = require("mongoose");
const env = require("./env");

const connectDb = async () => {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is required in environment variables.");
  }

  await mongoose.connect(env.mongodbUri);
  console.log("MongoDB connected.");
};

module.exports = connectDb;
