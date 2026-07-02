import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import JobCard from "../components/JobCard";

const JOB_TYPES = ["Full-time", "Part-time", "Remote", "Contract"];
const CATEGORIES = [
    "Software Development",
    "Design",
    "Marketing",
    "Operations",
    "Sales",
    "Finance",
];

const Jobs = () => {
    const {
        jobs,
        loading,
        selectedCategory,
        setSelectedCategory,
        selectedJobType,
        setSelectedJobType,
        location,
        setLocation,
        sortType,
        setSortType,
        salaryMin,
        setSalaryMin,
        salaryMax,
        setSalaryMax,
    } = useContext(AppContext);

    return (
        <div className="jobs-layout">
            <aside className="filters-sidebar">
                <h3 style={{ marginBottom: "1.5rem", fontSize: "1.1rem" }}>Filters</h3>

                <div className="filter-group">
                    <p className="filter-group-title">Location</p>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Remote, New York"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <p className="filter-group-title">Salary Range (USD/yr)</p>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <input
                            type="number"
                            className="form-input"
                            placeholder="Min"
                            value={salaryMin}
                            onChange={(e) => setSalaryMin(e.target.value)}
                            min="0"
                        />
                        <input
                            type="number"
                            className="form-input"
                            placeholder="Max"
                            value={salaryMax}
                            onChange={(e) => setSalaryMax(e.target.value)}
                            min="0"
                        />
                    </div>
                </div>

                <div className="filter-group">
                    <p className="filter-group-title">Category</p>
                    {CATEGORIES.map((cat) => (
                        <label key={cat} className="checkbox-label">
                            <input
                                type="radio"
                                name="category"
                                checked={selectedCategory === cat}
                                onChange={() => setSelectedCategory(selectedCategory === cat ? "" : cat)}
                            />
                            {cat}
                        </label>
                    ))}
                    {selectedCategory && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem" }}
                            onClick={() => setSelectedCategory("")}
                        >
                            Clear Category
                        </button>
                    )}
                </div>

                <div className="filter-group">
                    <p className="filter-group-title">Job Type</p>
                    {JOB_TYPES.map((type) => (
                        <label key={type} className="checkbox-label">
                            <input
                                type="radio"
                                name="jobType"
                                checked={selectedJobType === type}
                                onChange={() => setSelectedJobType(selectedJobType === type ? "" : type)}
                            />
                            {type}
                        </label>
                    ))}
                    {selectedJobType && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem" }}
                            onClick={() => setSelectedJobType("")}
                        >
                            Clear Type
                        </button>
                    )}
                </div>
            </aside>

            <div className="jobs-list-container">
                <div className="sort-header">
                    <h2 style={{ fontSize: "1.5rem" }}>
                        {loading ? "Loading..." : `${jobs.length} Jobs Found`}
                    </h2>
                    <select
                        className="sort-select"
                        value={sortType}
                        onChange={(e) => setSortType(e.target.value)}
                    >
                        <option value="latest">Latest</option>
                        <option value="high-low">Salary: High to Low</option>
                        <option value="low-high">Salary: Low to High</option>
                    </select>
                </div>

                {loading ? (
                    <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                        <div className="pulse">Loading jobs...</div>
                    </div>
                ) : jobs.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                        <p style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>No jobs match your filters</p>
                        <p style={{ fontSize: "0.9rem" }}>Try adjusting your search criteria</p>
                    </div>
                ) : (
                    <div className="jobs-grid">
                        {jobs.map((job) => (
                            <JobCard key={job._id} job={job} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Jobs;
