import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const JOB_TYPES = ["Full-time", "Part-time", "Remote", "Contract"];

const PostJob = () => {
    const navigate = useNavigate();
    const { userData, postJob } = useContext(AppContext);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        title: "",
        company: "",
        location: "",
        category: "",
        jobType: "Full-time",
        salary: "",
        description: "",
        requirements: "",
        isFeatured: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    };

    const creditCost = form.isFeatured ? 2 : 1;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if ((userData?.jobPostCredits ?? 0) < creditCost) {
            return;
        }

        setSubmitting(true);
        const success = await postJob({
            ...form,
            salary: Number(form.salary),
            requirements: form.requirements.split(",").map((r) => r.trim()).filter(Boolean),
        });
        setSubmitting(false);

        if (success) {
            navigate("/recruiter-dashboard");
        }
    };

    const noCredits = (userData?.jobPostCredits ?? 0) < creditCost;

    return (
        <div style={{ maxWidth: 750, margin: "0 auto", padding: "3rem 0" }}>
            <div className="dashboard-title-bar">
                <h1>Post a New Job</h1>
                <p style={{ color: "var(--text-secondary)" }}>
                    Credits remaining: <strong>{userData?.jobPostCredits ?? 0}</strong>
                </p>
            </div>

            {noCredits && (
                <div className="premium-status-banner" style={{ marginBottom: "2rem" }}>
                    <div>
                        <h3 style={{ marginBottom: "0.5rem" }}>No credits left</h3>
                        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                            Purchase a job posting credits pack to continue posting jobs.
                        </p>
                    </div>
                    <Link to="/pricing" className="btn btn-primary">Buy Credits</Link>
                </div>
            )}

            <form onSubmit={handleSubmit} className="profile-card">
                <div className="form-group">
                    <label className="form-label">Job Title *</label>
                    <input
                        type="text"
                        name="title"
                        className="form-input"
                        value={form.title}
                        onChange={handleChange}
                        required
                        disabled={noCredits}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Company *</label>
                    <input
                        type="text"
                        name="company"
                        className="form-input"
                        value={form.company}
                        onChange={handleChange}
                        required
                        disabled={noCredits}
                    />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div className="form-group">
                        <label className="form-label">Location *</label>
                        <input
                            type="text"
                            name="location"
                            className="form-input"
                            value={form.location}
                            onChange={handleChange}
                            required
                            disabled={noCredits}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Category *</label>
                        <input
                            type="text"
                            name="category"
                            className="form-input"
                            placeholder="e.g. Software Development"
                            value={form.category}
                            onChange={handleChange}
                            required
                            disabled={noCredits}
                        />
                    </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div className="form-group">
                        <label className="form-label">Job Type *</label>
                        <select
                            name="jobType"
                            className="form-select"
                            value={form.jobType}
                            onChange={handleChange}
                            disabled={noCredits}
                        >
                            {JOB_TYPES.map((t) => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Salary (USD/year) *</label>
                        <input
                            type="number"
                            name="salary"
                            className="form-input"
                            value={form.salary}
                            onChange={handleChange}
                            required
                            min="0"
                            disabled={noCredits}
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label">Description *</label>
                    <textarea
                        name="description"
                        className="form-textarea"
                        value={form.description}
                        onChange={handleChange}
                        required
                        disabled={noCredits}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Requirements (comma-separated)</label>
                    <textarea
                        name="requirements"
                        className="form-textarea"
                        placeholder="3+ years React experience, Strong CSS skills, ..."
                        value={form.requirements}
                        onChange={handleChange}
                        disabled={noCredits}
                    />
                </div>

                <div className="form-group">
                    <label className="checkbox-label featured-checkbox">
                        <input
                            type="checkbox"
                            name="isFeatured"
                            checked={form.isFeatured}
                            onChange={handleChange}
                            disabled={noCredits}
                        />
                        <span>
                            <strong>Featured Listing</strong> — appears at the top of search results (costs 2 credits)
                        </span>
                    </label>
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting || noCredits}>
                    {submitting ? "Posting..." : `Post Job (${creditCost} credit${creditCost > 1 ? "s" : ""})`}
                </button>
            </form>
        </div>
    );
};

export default PostJob;
