import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import JobCard from "../components/JobCard";

const CATEGORIES = [
    { name: "Software Development", icon: "SD", count: "120+ open roles" },
    { name: "Design", icon: "DE", count: "45+ open roles" },
    { name: "Marketing", icon: "MK", count: "60+ open roles" },
    { name: "Operations", icon: "OP", count: "35+ open roles" },
];

const Home = () => {
    const navigate = useNavigate();
    const {
        jobs,
        search,
        setSearch,
        location,
        setLocation,
        setSelectedCategory,
    } = useContext(AppContext);

    const handleSearch = () => {
        navigate("/jobs");
    };

    const handleCategoryClick = (category) => {
        setSelectedCategory(category);
        navigate("/jobs");
    };

    const featuredJobs = jobs.slice(0, 4);

    return (
        <>
            <section className="hero-section">
                <div className="hero-shell">
                    <div className="hero-copy">
                        <div className="hero-badge"><span /> New opportunities added daily</div>
                        <h1 className="hero-title">
                            Great work starts with the <span>right opportunity.</span>
                        </h1>
                        <p className="hero-subtitle">
                            Discover high-quality roles from teams that are ready to hire.
                            Search, apply, and keep every application organized in one place.
                        </p>
                        <div className="hero-actions">
                            <button type="button" className="btn btn-primary" onClick={handleSearch}>
                                Browse open roles
                            </button>
                            <button type="button" className="btn btn-outline" onClick={() => navigate("/pricing")}>
                                For employers
                            </button>
                        </div>
                        <div className="hero-stats">
                            <div className="stat-item">
                                <strong>10,000+</strong>
                                <span>verified opportunities</span>
                            </div>
                            <div className="stat-item">
                                <strong>2,400+</strong>
                                <span>growing companies</span>
                            </div>
                            <div className="stat-item">
                                <strong>48 hrs</strong>
                                <span>average first response</span>
                            </div>
                        </div>
                    </div>

                    <div className="hero-panel">
                        <div className="hero-panel-card">
                            <div className="panel-topline">
                                <p className="panel-label">Recommended for you</p>
                                <span>92% match</span>
                            </div>
                            <div className="panel-company">
                                <span className="panel-company-mark">N</span>
                                <div>
                                    <h3>Senior Product Designer</h3>
                                    <p>Northstar Labs · Remote</p>
                                </div>
                            </div>
                            <div className="panel-meta">
                                <span>Full-time</span><span>$120k–$155k</span>
                            </div>
                            <div className="panel-divider" />
                            <ul>
                                <li><span>01</span> Personalized job matches</li>
                                <li><span>02</span> Transparent salary information</li>
                                <li><span>03</span> Application status tracking</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="search-container">
                    <div className="search-field">
                        <span className="search-icon">⌕</span>
                        <input
                            type="text"
                            placeholder="Job title or keyword"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                    </div>
                    <div className="search-field">
                        <span className="search-icon">○</span>
                        <input
                            type="text"
                            placeholder="Location"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                        />
                    </div>
                    <button type="button" className="btn btn-primary" onClick={handleSearch}>
                        Search Jobs
                    </button>
                </div>

                <div className="trust-strip">
                    <span className="trust-label">Trusted by ambitious teams and candidates</span>
                    <span className="trust-pill">Northstar</span>
                    <span className="trust-pill">Vertex</span>
                    <span className="trust-pill">Acme Co.</span>
                    <span className="trust-pill">Layer</span>
                </div>
            </section>

            <section className="categories-section">
                <div className="section-header">
                    <div>
                        <p className="section-eyebrow">Explore opportunities</p>
                        <h2 className="section-title">Find your field</h2>
                    </div>
                    <button type="button" className="text-link" onClick={() => navigate("/jobs")}>View all roles →</button>
                </div>
                <div className="categories-grid">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.name}
                            type="button"
                            className="category-card"
                            onClick={() => handleCategoryClick(cat.name)}
                            style={{ border: "none", textAlign: "left", width: "100%" }}
                        >
                            <div className="category-icon">{cat.icon}</div>
                            <h3 className="category-title">{cat.name}</h3>
                            <p className="category-count">{cat.count}</p>
                        </button>
                    ))}
                </div>
            </section>

            {featuredJobs.length > 0 && (
                <section className="categories-section">
                    <div className="section-header">
                        <div>
                            <p className="section-eyebrow">Fresh from hiring teams</p>
                            <h2 className="section-title">Latest opportunities</h2>
                        </div>
                        <button type="button" className="btn btn-outline" onClick={() => navigate("/jobs")}>
                            View All
                        </button>
                    </div>
                    <div className="jobs-grid">
                        {featuredJobs.map((job) => (
                            <JobCard key={job._id} job={job} />
                        ))}
                    </div>
                </section>
            )}
        </>
    );
};

export default Home;
