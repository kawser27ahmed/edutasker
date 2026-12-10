import mongoose from "mongoose";

const dbConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("DB Connection established successfully");
  } catch (error) {
    console.error("DB Connection failed:", error);
  }
}
export default dbConnection;