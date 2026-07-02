import React, { useContext, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import StatusTimeline from "../components/StatusTimeline";
import KanbanBoard from "../components/KanbanBoard";
import AnalyticsPanel from "../components/AnalyticsPanel";

const STATUS_CLASS = {
    Applied: "applied",
    Shortlisted: "shortlisted",
    Interviewing: "interviewing",
    Offered: "offered",
    Rejected: "rejected",
};

const Dashboard = () => {
    const { userData, applications, analytics, updateProfile, uploadResumeFile, fetchCandidateAnalytics, fetchCandidateApplications } = useContext(AppContext);
    const [activeTab, setActiveTab] = useState("applications");
    const [viewMode, setViewMode] = useState("table");
    const [resumeUrl, setResumeUrl] = useState(userData?.resumeUrl || "");
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        setResumeUrl(userData?.resumeUrl || "");
    }, [userData?.resumeUrl]);

    useEffect(() => {
        if (activeTab === "analytics" && userData?.isPremiumCandidate) {
            fetchCandidateAnalytics();
        }
    }, [activeTab, userData?.isPremiumCandidate]);

    useEffect(() => {
        if (activeTab !== "applications") return;
        const interval = setInterval(() => {
            fetchCandidateApplications();
        }, 30000);
        return () => clearInterval(interval);
    }, [activeTab]);

    const stats = {
        total: applications.length,
        interviewing: applications.filter((a) => a.status === "Interviewing").length,
        offered: applications.filter((a) => a.status === "Offered").length,
    };

    const handleSaveResume = async (e) => {
        e.preventDefault();
        setSaving(true);
        await updateProfile({ resumeUrl });
        setSaving(false);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        await uploadResumeFile(file);
        setUploading(false);
        e.target.value = "";
    };

    return (
        <div className="dashboard-container">
            <aside className="dashboard-sidebar">
                <ul className="dashboard-menu">
                    <li
                        className={`dashboard-menu-item ${activeTab === "applications" ? "active" : ""}`}
                        onClick={() => setActiveTab("applications")}
                    >
                        📋 My Applications
                    </li>
                    {userData?.isPremiumCandidate && (
                        <li
                            className={`dashboard-menu-item ${activeTab === "analytics" ? "active" : ""}`}
                            onClick={() => setActiveTab("analytics")}
                        >
                            📊 Analytics
                        </li>
                    )}
                    <li
                        className={`dashboard-menu-item ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => setActiveTab("profile")}
                    >
                        👤 Profile & Resume
                    </li>
                </ul>
            </aside>

            <div className="dashboard-content">
                <div className="dashboard-title-bar">
                    <h1>Candidate Dashboard</h1>
                    {userData?.isPremiumCandidate && (
                        <span className="premium-badge">⭐ Featured Candidate</span>
                    )}
                </div>

                {!userData?.isPremiumCandidate && (
                    <div className="premium-status-banner">
                        <div>
                            <h3 style={{ marginBottom: "0.5rem" }}>Upgrade to Premium</h3>
                            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                                Get a featured badge, analytics, and stand out to top recruiters.
                            </p>
                        </div>
                        <Link to="/pricing" className="btn btn-primary">
                            View Plans
                        </Link>
                    </div>
                )}

                {activeTab === "applications" && (
                    <>
                        <div className="dashboard-stats">
                            <div className="stat-card">
                                <div className="stat-icon blue">📨</div>
                                <div>
                                    <p className="stat-number">{stats.total}</p>
                                    <p className="stat-label">Total Applied</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon purple">🎯</div>
                                <div>
                                    <p className="stat-number">{stats.interviewing}</p>
                                    <p className="stat-label">Interviewing</p>
                                </div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon green">🏆</div>
                                <div>
                                    <p className="stat-number">{stats.offered}</p>
                                    <p className="stat-label">Offers</p>
                                </div>
                            </div>
                        </div>

                        <div className="view-toggle">
                            <button
                                type="button"
                                className={`btn ${viewMode === "table" ? "btn-primary" : "btn-secondary"}`}
                                onClick={() => setViewMode("table")}
                            >
                                Table View
                            </button>
                            <button
                                type="button"
                                className={`btn ${viewMode === "kanban" ? "btn-primary" : "btn-secondary"}`}
                                onClick={() => setViewMode("kanban")}
                            >
                                Kanban Board
                            </button>
                        </div>

                        {applications.length === 0 ? (
                            <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                                <p style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>No applications yet</p>
                                <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
                            </div>
                        ) : viewMode === "kanban" ? (
                            <KanbanBoard applications={applications} />
                        ) : (
                            <table className="applications-table">
                                <thead>
                                    <tr>
                                        <th>Job</th>
                                        <th>Company</th>
                                        <th>Status</th>
                                        <th>Progress</th>
                                        <th>Applied</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {applications.map((app) => (
                                        <tr key={app._id}>
                                            <td>
                                                <Link
                                                    to={`/job/${app.jobId?._id}`}
                                                    style={{ color: "var(--color-primary)", fontWeight: 600 }}
                                                >
                                                    {app.jobId?.title || "—"}
                                                </Link>
                                            </td>
                                            <td>{app.jobId?.company || "—"}</td>
                                            <td>
                                                <span className={`status-badge ${STATUS_CLASS[app.status] || "applied"}`}>
                                                    {app.status}
                                                </span>
                                            </td>
                                            <td>
                                                <StatusTimeline status={app.status} />
                                            </td>
                                            <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                                                {new Date(app.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </>
                )}

                {activeTab === "analytics" && userData?.isPremiumCandidate && (
                    <AnalyticsPanel analytics={analytics} />
                )}

                {activeTab === "profile" && (
                    <div className="profile-card">
                        <div className="profile-avatar-row">
                            {userData?.profileImage ? (
                                <img src={userData.profileImage} alt="" className="profile-avatar" />
                            ) : (
                                <div
                                    className="company-logo-placeholder"
                                    style={{ width: 80, height: 80, borderRadius: "50%" }}
                                >
                                    {userData?.name?.charAt(0) || "U"}
                                </div>
                            )}
                            <div className="profile-details">
                                <h3>
                                    {userData?.name || "User"}
                                    {userData?.isPremiumCandidate && (
                                        <span className="premium-badge">⭐ Premium</span>
                                    )}
                                </h3>
                                <p style={{ color: "var(--text-secondary)" }}>{userData?.email}</p>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Upload Resume (PDF, DOC, DOCX — max 5MB)</label>
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={handleFileUpload}
                                disabled={uploading}
                                className="form-input"
                            />
                            {uploading && (
                                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "0.5rem" }}>
                                    Uploading...
                                </p>
                            )}
                        </div>

                        <form onSubmit={handleSaveResume}>
                            <div className="form-group">
                                <label className="form-label">Or paste a Resume URL</label>
                                <input
                                    type="url"
                                    className="form-input"
                                    placeholder="https://drive.google.com/your-resume.pdf"
                                    value={resumeUrl}
                                    onChange={(e) => setResumeUrl(e.target.value)}
                                />
                                <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "0.5rem" }}>
                                    Required before applying to jobs.
                                </p>
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? "Saving..." : "Save Resume URL"}
                            </button>
                        </form>

                        {userData?.resumeUrl && (
                            <a
                                href={userData.resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary"
                                style={{ width: "fit-content" }}
                            >
                                View Current Resume
                            </a>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
