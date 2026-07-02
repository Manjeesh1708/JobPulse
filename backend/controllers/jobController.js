import jobModel from "../models/jobModel.js";
import applicationModel from "../models/applicationModel.js";
import userModel from "../models/userModel.js";

const FEATURED_CREDIT_COST = 2;
const STANDARD_CREDIT_COST = 1;

// Post a new job (Recruiter only)
const postJob = async (req, res) => {
    try {
        const { title, description, company, location, category, jobType, salary, requirements, isFeatured } = req.body;
        const userId = req.userId;

        const recruiter = req.user || await userModel.findById(userId);
        if (!recruiter || recruiter.role !== "recruiter") {
            return res.json({ success: false, message: "Unauthorized. Recruiters only." });
        }

        const creditCost = isFeatured ? FEATURED_CREDIT_COST : STANDARD_CREDIT_COST;

        if (recruiter.jobPostCredits < creditCost) {
            return res.json({
                success: false,
                message: isFeatured
                    ? `Featured jobs require ${FEATURED_CREDIT_COST} credits. Please purchase more credits.`
                    : "Insufficient credits. Please purchase more credits to post jobs.",
            });
        }

        const jobData = {
            title,
            description,
            company,
            location,
            category,
            jobType,
            salary: Number(salary),
            requirements: Array.isArray(requirements) ? requirements : requirements.split(",").map(r => r.trim()),
            postedBy: userId,
            isFeatured: Boolean(isFeatured),
        };

        const newJob = new jobModel(jobData);
        await newJob.save();

        recruiter.jobPostCredits -= creditCost;
        await recruiter.save();

        res.json({
            success: true,
            message: isFeatured ? "Featured job posted successfully" : "Job posted successfully",
            job: newJob,
            remainingCredits: recruiter.jobPostCredits,
        });
    } catch (error) {
        console.log("Error posting job:", error);
        res.json({ success: false, message: error.message });
    }
};

// Fetch all jobs with filters
const listJobs = async (req, res) => {
    try {
        const { search, location, category, jobType, sort, salaryMin, salaryMax } = req.query;
        let query = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { company: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
            ];
        }

        if (location) {
            query.location = { $regex: location, $options: "i" };
        }

        if (category) {
            query.category = { $regex: category, $options: "i" };
        }

        if (jobType) {
            query.jobType = jobType;
        }

        if (salaryMin || salaryMax) {
            query.salary = {};
            if (salaryMin) query.salary.$gte = Number(salaryMin);
            if (salaryMax) query.salary.$lte = Number(salaryMax);
        }

        let jobsQuery = jobModel.find(query).populate("postedBy", "name email profileImage");

        if (sort === "low-high") {
            jobsQuery = jobsQuery.sort({ isFeatured: -1, salary: 1 });
        } else if (sort === "high-low") {
            jobsQuery = jobsQuery.sort({ isFeatured: -1, salary: -1 });
        } else {
            jobsQuery = jobsQuery.sort({ isFeatured: -1, createdAt: -1 });
        }

        const jobs = await jobsQuery;
        res.json({ success: true, jobs });
    } catch (error) {
        console.log("Error listing jobs:", error);
        res.json({ success: false, message: error.message });
    }
};

// Get single job details
const getJobDetails = async (req, res) => {
    try {
        const { jobId } = req.params;
        const job = await jobModel.findById(jobId).populate("postedBy", "name email profileImage");

        if (!job) {
            return res.json({ success: false, message: "Job not found" });
        }

        res.json({ success: true, job });
    } catch (error) {
        console.log("Error getting job details:", error);
        res.json({ success: false, message: error.message });
    }
};

// Apply to a job (Candidate only)
const applyJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const userId = req.userId;

        const candidate = req.user || await userModel.findById(userId);
        if (!candidate || candidate.role !== "candidate") {
            return res.json({ success: false, message: "Only candidates can apply to jobs" });
        }

        if (!candidate.resumeUrl) {
            return res.json({ success: false, message: "Please upload your resume in your dashboard before applying" });
        }

        const existingApplication = await applicationModel.findOne({ jobId, candidateId: userId });
        if (existingApplication) {
            return res.json({ success: false, message: "You have already applied to this job" });
        }

        const application = new applicationModel({
            jobId,
            candidateId: userId,
            resumeUrl: candidate.resumeUrl,
        });

        await application.save();
        res.json({ success: true, message: "Application submitted successfully", application });
    } catch (error) {
        console.log("Error applying to job:", error);
        res.json({ success: false, message: error.message });
    }
};

// Get candidate applications
const getCandidateApplications = async (req, res) => {
    try {
        const applications = await applicationModel.find({ candidateId: req.userId })
            .populate("jobId")
            .sort({ createdAt: -1 });

        res.json({ success: true, applications });
    } catch (error) {
        console.log("Error fetching candidate applications:", error);
        res.json({ success: false, message: error.message });
    }
};

// Premium candidate analytics
const getCandidateAnalytics = async (req, res) => {
    try {
        const user = req.user || await userModel.findById(req.userId);

        if (!user?.isPremiumCandidate) {
            return res.json({ success: false, message: "Premium membership required for analytics" });
        }

        const applications = await applicationModel.find({ candidateId: req.userId })
            .populate("jobId", "title company category salary")
            .sort({ createdAt: -1 });

        const statusCounts = {
            Applied: 0,
            Shortlisted: 0,
            Interviewing: 0,
            Offered: 0,
            Rejected: 0,
        };

        let totalResponseDays = 0;
        let respondedCount = 0;

        applications.forEach((app) => {
            statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
            if (app.status !== "Applied") {
                const days = (new Date(app.updatedAt) - new Date(app.createdAt)) / (1000 * 60 * 60 * 24);
                totalResponseDays += days;
                respondedCount++;
            }
        });

        const total = applications.length;
        const responseRate = total > 0
            ? Math.round(((total - statusCounts.Applied) / total) * 100)
            : 0;
        const avgResponseDays = respondedCount > 0
            ? Math.round(totalResponseDays / respondedCount)
            : 0;
        const offerRate = total > 0
            ? Math.round((statusCounts.Offered / total) * 100)
            : 0;

        const monthlyTrend = {};
        applications.forEach((app) => {
            const key = new Date(app.createdAt).toLocaleString("en-US", { month: "short", year: "numeric" });
            monthlyTrend[key] = (monthlyTrend[key] || 0) + 1;
        });

        res.json({
            success: true,
            analytics: {
                total,
                statusCounts,
                responseRate,
                avgResponseDays,
                offerRate,
                monthlyTrend,
                recentApplications: applications.slice(0, 5),
            },
        });
    } catch (error) {
        console.log("Error fetching analytics:", error);
        res.json({ success: false, message: error.message });
    }
};

// Get recruiter's job applicants
const getRecruiterApplications = async (req, res) => {
    try {
        const jobs = await jobModel.find({ postedBy: req.userId });
        const jobIds = jobs.map(job => job._id);

        const applications = await applicationModel.find({ jobId: { $in: jobIds } })
            .populate("jobId")
            .populate("candidateId", "name email profileImage resumeUrl isPremiumCandidate")
            .sort({ createdAt: -1 });

        res.json({ success: true, applications, jobs });
    } catch (error) {
        console.log("Error fetching recruiter applications:", error);
        res.json({ success: false, message: error.message });
    }
};

// Update application status (Recruiter only)
const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId, status } = req.body;

        if (!["Applied", "Shortlisted", "Interviewing", "Offered", "Rejected"].includes(status)) {
            return res.json({ success: false, message: "Invalid application status" });
        }

        const application = await applicationModel.findById(applicationId).populate("jobId");
        if (!application) {
            return res.json({ success: false, message: "Application not found" });
        }

        const job = await jobModel.findById(application.jobId?._id || application.jobId);
        if (!job || job.postedBy.toString() !== req.userId) {
            return res.json({ success: false, message: "Unauthorized to update this application" });
        }

        application.status = status;
        await application.save();

        res.json({ success: true, message: `Status updated to ${status}`, application });
    } catch (error) {
        console.log("Error updating status:", error);
        res.json({ success: false, message: error.message });
    }
};

export {
    postJob,
    listJobs,
    getJobDetails,
    applyJob,
    getCandidateApplications,
    getCandidateAnalytics,
    getRecruiterApplications,
    updateApplicationStatus,
};
