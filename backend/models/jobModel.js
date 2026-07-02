import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    category: { type: String, required: true },
    jobType: { type: String, enum: ["Full-time", "Part-time", "Remote", "Contract"], required: true },
    salary: { type: Number, required: true },
    requirements: { type: [String], required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

const jobModel = mongoose.models.job || mongoose.model("job", jobSchema);

export default jobModel;
