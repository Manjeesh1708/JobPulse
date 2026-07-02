import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "job", required: true },
    candidateId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    resumeUrl: { type: String, required: true },
    status: { 
        type: String, 
        enum: ["Applied", "Shortlisted", "Interviewing", "Offered", "Rejected"], 
        default: "Applied" 
    }
}, { timestamps: true });

const applicationModel = mongoose.models.application || mongoose.model("application", applicationSchema);

export default applicationModel;
