import express from "express";
import cors from "cors";
import path from "path";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import userRouter from "./routes/userRoute.js";
import jobRouter from "./routes/jobRoute.js";
import paymentRouter from "./routes/paymentRoute.js";

const app = express();
const PORT = process.env.PORT || 4000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// API endpoints
app.get("/", (req, res) => {
    res.send("Job Portal API is running!");
});

app.use("/api/user", userRouter);
app.use("/api/job", jobRouter);
app.use("/api/payment", paymentRouter);

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
