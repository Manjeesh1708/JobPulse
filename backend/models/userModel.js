import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    clerkId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    name: { type: String },
    profileImage: { type: String },
    role: { type: String, enum: ["candidate", "recruiter"], default: "candidate" },
    isPremiumCandidate: { type: Boolean, default: false },
    jobPostCredits: { type: Number, default: 3 }, // Free credits for posting jobs
    resumeUrl: { type: String, default: "" }
}, { timestamps: true });

const userModel = mongoose.models.user || mongoose.model("user", userSchema);

export default userModel;
