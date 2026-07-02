import React, { useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const STATUSES = ["Applied", "Shortlisted", "Interviewing", "Offered", "Rejected"];

const RecruiterDashboard = () => {
    const {
        userData,
        recruiterJobs,
        recruiterApplications,
        updateApplicationStatus,
        fetchRecruiterApplications,
    } = useContext(AppContext);

    useEffect(() => {
        const interval = setInterval(() => {
            fetchRecruiterApplications();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleStatusChange = async (applicationId, status) => {
        await updateApplicationStatus(applicationId, status);
    };

    return (
        <div className="dashboard-container">
            <aside className="dashboard-sidebar">
                <div className="profile-card" style={{ padding: "1.25rem" }}>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                        Job Post Credits
                    </p>
                    <p className="stat-number">{userData?.jobPostCredits ?? 0}</p>
                    <Link to="/post-job" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
                        Post New Job
                    </Link>
                    <Link to="/pricing" className="btn btn-outline" style={{ width: "100%", marginTop: "0.5rem" }}>
                        Buy Credits
                    </Link>
                </div>
            </aside>

            <div className="dashboard-content">
                <div className="dashboard-title-bar">
                    <h1>Recruiter Console</h1>
                </div>

                <div className="dashboard-stats">
                    <div className="stat-card">
                        <div className="stat-icon blue">💼</div>
                        <div>
                            <p className="stat-number">{recruiterJobs.length}</p>
                            <p className="stat-label">Active Jobs</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon purple">👥</div>
                        <div>
                            <p className="stat-number">{recruiterApplications.length}</p>
                            <p className="stat-label">Total Applicants</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon green">⭐</div>
                        <div>
                            <p className="stat-number">{userData?.jobPostCredits ?? 0}</p>
                            <p className="stat-label">Credits Left</p>
                        </div>
                    </div>
                </div>

                <h2 style={{ fontSize: "1.35rem", marginBottom: "1.5rem" }}>Applicants</h2>

                {recruiterApplications.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                        <p style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>No applicants yet</p>
                        <Link to="/post-job" className="btn btn-primary">Post Your First Job</Link>
                    </div>
                ) : (
                    <table className="applications-table">
                        <thead>
                            <tr>
                                <th>Candidate</th>
                                <th>Job</th>
                                <th>Resume</th>
                                <th>Status</th>
                                <th>Applied</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recruiterApplications.map((app) => (
                                <tr key={app._id}>
                                    <td>
                                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                                            {app.candidateId?.profileImage ? (
                                                <img
                                                    src={app.candidateId.profileImage}
                                                    alt=""
                                                    style={{ width: 36, height: 36, borderRadius: "50%" }}
                                                />
                                            ) : (
                                                <div
                                                    className="company-logo-placeholder"
                                                    style={{ width: 36, height: 36, fontSize: "0.9rem" }}
                                                >
                                                    {app.candidateId?.name?.charAt(0) || "C"}
                                                </div>
                                            )}
                                            <div>
                                                <p style={{ fontWeight: 600 }}>
                                                    {app.candidateId?.name || "Candidate"}
                                                    {app.candidateId?.isPremiumCandidate && (
                                                        <span className="premium-badge" style={{ marginLeft: "0.5rem" }}>
                                                            ⭐
                                                        </span>
                                                    )}
                                                </p>
                                                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                                                    {app.candidateId?.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{app.jobId?.title || "—"}</td>
                                    <td>
                                        {app.resumeUrl ? (
                                            <a
                                                href={app.resumeUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-secondary"
                                                style={{ padding: "0.35rem 0.75rem", fontSize: "0.8rem" }}
                                            >
                                                View Resume
                                            </a>
                                        ) : (
                                            "—"
                                        )}
                                    </td>
                                    <td>
                                        <select
                                            className="form-select"
                                            value={app.status}
                                            onChange={(e) => handleStatusChange(app._id, e.target.value)}
                                            style={{ width: "auto", minWidth: "140px", padding: "0.4rem 0.75rem" }}
                                        >
                                            {STATUSES.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                                        {new Date(app.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                {recruiterJobs.length > 0 && (
                    <>
                        <h2 style={{ fontSize: "1.35rem", margin: "2.5rem 0 1.5rem" }}>Your Posted Jobs</h2>
                        <div className="jobs-grid">
                            {recruiterJobs.map((job) => (
                                <div key={job._id} className="job-card">
                                    <div>
                                        <h3 className="job-card-title">{job.title}</h3>
                                        <p className="job-card-company">{job.company}</p>
                                        <div className="job-tags">
                                            <span className="tag tag-location">📍 {job.location}</span>
                                            <span className="tag tag-type">💼 {job.jobType}</span>
                                            {job.isFeatured && <span className="featured-badge">⭐ Featured</span>}
                                        </div>
                                    </div>
                                    <Link to={`/job/${job._id}`} className="btn btn-secondary" style={{ padding: "0.5rem 1rem" }}>
                                        View
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default RecruiterDashboard;
