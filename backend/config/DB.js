import mongoose from "mongoose";

const connectDb = async () => {
  try {
    if (!process.env.MONGOSE_URL) {
      throw new Error("MONGOSE_URL is missing in environment variables");
    }

    await mongoose.connect(process.env.MONGOSE_URL);

    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDb;
