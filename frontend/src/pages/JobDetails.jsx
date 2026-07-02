import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { AppContext } from "../context/AppContext";

const JobDetails = () => {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const { isSignedIn } = useAuth();
    const { fetchJobDetails, applyToJob, userData, applications, fetchCandidateApplications } = useContext(AppContext);

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        const loadJob = async () => {
            setLoading(true);
            const data = await fetchJobDetails(jobId);
            setJob(data);
            setLoading(false);
        };
        loadJob();
    }, [jobId]);

    const alreadyApplied = applications.some(
        (app) => app.jobId?._id === jobId || app.jobId === jobId
    );

    const handleApply = async () => {
        if (!isSignedIn) {
            navigate("/");
            return;
        }

        if (userData?.role !== "candidate") {
            return;
        }

        setApplying(true);
        const success = await applyToJob(jobId);
        setApplying(false);

        if (success) {
            navigate("/dashboard");
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: "center", padding: "5rem" }}>
                <div className="pulse" style={{ color: "var(--color-primary)" }}>Loading job details...</div>
            </div>
        );
    }

    if (!job) {
        return (
            <div style={{ textAlign: "center", padding: "5rem" }}>
                <h2>Job not found</h2>
                <Link to="/jobs" className="btn btn-primary" style={{ marginTop: "1.5rem" }}>
                    Back to Jobs
                </Link>
            </div>
        );
    }

    const companyInitial = job.company ? job.company.charAt(0).toUpperCase() : "J";
    const formattedSalary = job.salary ? `$${job.salary.toLocaleString()}/yr` : "Competitive";

    return (
        <div className="job-details-container">
            <div className="job-details-header">
                <div className="job-info-left">
                    <div className="company-logo-placeholder">{companyInitial}</div>
                    <div>
                        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                            {job.title}
                            {job.isFeatured && <span className="featured-badge">⭐ Featured</span>}
                        </h1>
                        <p style={{ color: "var(--color-primary)", fontWeight: 600, fontSize: "1.1rem" }}>
                            {job.company}
                        </p>
                        <div className="job-tags" style={{ marginTop: "1rem" }}>
                            <span className="tag tag-location">📍 {job.location}</span>
                            <span className="tag tag-type">💼 {job.jobType}</span>
                            <span className="tag tag-salary">💵 {formattedSalary}</span>
                            <span className="tag tag-type">{job.category}</span>
                        </div>
                    </div>
                </div>
                <div>
                    {userData?.role === "candidate" && (
                        alreadyApplied ? (
                            <button type="button" className="btn btn-secondary" disabled>
                                Already Applied
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleApply}
                                disabled={applying}
                            >
                                {applying ? "Applying..." : "Apply Now"}
                            </button>
                        )
                    )}
                    {!isSignedIn && (
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                            Sign in as a candidate to apply
                        </p>
                    )}
                </div>
            </div>

            <div className="job-details-body">
                <section>
                    <h2 className="detail-section-title">Job Description</h2>
                    <p style={{ color: "var(--text-secondary)", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
                        {job.description}
                    </p>
                </section>

                {job.requirements?.length > 0 && (
                    <section>
                        <h2 className="detail-section-title">Requirements</h2>
                        <ul className="requirements-list">
                            {job.requirements.map((req, i) => (
                                <li key={i}>{req}</li>
                            ))}
                        </ul>
                    </section>
                )}

                {job.postedBy && (
                    <section>
                        <h2 className="detail-section-title">Posted By</h2>
                        <p style={{ color: "var(--text-secondary)" }}>
                            {job.postedBy.name || job.postedBy.email}
                        </p>
                    </section>
                )}
            </div>
        </div>
    );
};

export default JobDetails;
