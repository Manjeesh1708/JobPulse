import mongoose from "mongoose";
import 'dotenv/config';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI + "/job-portal");
        console.log("MongoDB connected to job-portal database");
    } catch (error) {
        console.log("MongoDB connection error:", error);
    }
}

export default connectDB;
