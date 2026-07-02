import React from "react";
import { Link } from "react-router-dom";

const JobCard = ({ job }) => {
    const { _id, title, company, location, salary, jobType, isFeatured } = job;

    // Get the first letter of the company name to use as a mock logo letter
    const companyInitial = company ? company.charAt(0).toUpperCase() : "J";

    // Format currency to readable USD format
    const formattedSalary = salary ? `$${salary.toLocaleString()}/yr` : "Competitive";

    return (
        <div className={`job-card ${isFeatured ? "featured" : ""}`}>
            <div className="job-info-left">
                <div className="company-logo-placeholder">
                    {companyInitial}
                </div>
                <div className="job-details-meta">
                    <h3 className="job-card-title">
                        {title}
                        {isFeatured && <span className="featured-badge">Featured</span>}
                    </h3>
                    <p className="job-card-company">{company}</p>
                    <div className="job-tags">
                        <span className="tag tag-location">{location}</span>
                        <span className="tag tag-type">{jobType}</span>
                        <span className="tag tag-salary">{formattedSalary}</span>
                    </div>
                </div>
            </div>

            <div className="job-card-right">
                <Link to={`/job/${_id}`} className="btn btn-secondary" style={{ padding: "0.5rem 1.1rem" }}>
                    View role
                </Link>
                <span className="posted-date">
                    Posted {new Date(job.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
            </div>
        </div>
    );
};

export default JobCard;
