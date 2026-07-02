import { verifyToken } from "@clerk/backend";
import userModel from "../models/userModel.js";

// Verify Clerk JWT Token only
const verifyClerkToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.json({ success: false, message: "No token provided, authorization denied" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = await verifyToken(token, {
            secretKey: process.env.CLERK_SECRET_KEY,
        });

        req.clerkId = decoded.sub; // Clerk User ID is in the 'sub' claim
        next();
    } catch (error) {
        console.log("Token verification error:", error);
        return res.json({ success: false, message: "Token is not valid" });
    }
};

// Verifies token and attaches user._id from MongoDB to req.body.userId
const authUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.json({ success: false, message: "No token provided, authorization denied" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = await verifyToken(token, {
            secretKey: process.env.CLERK_SECRET_KEY,
        });

        const clerkId = decoded.sub;
        const user = await userModel.findOne({ clerkId });

        if (!user) {
            return res.json({ success: false, message: "User not found in database. Please sync your profile." });
        }

        req.userId = user._id.toString();
        req.user = user;
        next();
    } catch (error) {
        console.log("Auth user error:", error);
        return res.json({ success: false, message: "Not authorized" });
    }
};

// Verifies token, attaches user._id and checks if recruiter
const authRecruiter = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.json({ success: false, message: "No token provided, authorization denied" });
        }

        const token = authHeader.split(" ")[1];
        const decoded = await verifyToken(token, {
            secretKey: process.env.CLERK_SECRET_KEY,
        });

        const clerkId = decoded.sub;
        const user = await userModel.findOne({ clerkId });

        if (!user) {
            return res.json({ success: false, message: "Recruiter not found in database" });
        }

        if (user.role !== "recruiter") {
            return res.json({ success: false, message: "Access denied. Recruiters only." });
        }

        req.userId = user._id.toString();
        req.user = user;
        next();
    } catch (error) {
        console.log("Auth recruiter error:", error);
        return res.json({ success: false, message: "Not authorized" });
    }
};

export { verifyClerkToken, authUser, authRecruiter };
