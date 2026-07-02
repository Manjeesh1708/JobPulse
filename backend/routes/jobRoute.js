import express from "express";
import {
    postJob,
    listJobs,
    getJobDetails,
    applyJob,
    getCandidateApplications,
    getCandidateAnalytics,
    getRecruiterApplications,
    updateApplicationStatus,
} from "../controllers/jobController.js";
import { authUser, authRecruiter } from "../middleware/auth.js";

const jobRouter = express.Router();

// Public routes
jobRouter.get("/list", listJobs);
jobRouter.get("/details/:jobId", getJobDetails);

// Candidate routes
jobRouter.post("/apply/:jobId", authUser, applyJob);
jobRouter.get("/applications/candidate", authUser, getCandidateApplications);
jobRouter.get("/analytics/candidate", authUser, getCandidateAnalytics);

// Recruiter routes
jobRouter.post("/post", authRecruiter, postJob);
jobRouter.get("/applications/recruiter", authRecruiter, getRecruiterApplications);
jobRouter.post("/applications/status", authRecruiter, updateApplicationStatus);

export default jobRouter;
