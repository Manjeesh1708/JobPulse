import React from "react";
import { Link } from "react-router-dom";

const KANBAN_COLUMNS = [
    { key: "Applied", label: "Applied", className: "applied" },
    { key: "Shortlisted", label: "Shortlisted", className: "shortlisted" },
    { key: "Interviewing", label: "Interviewing", className: "interviewing" },
    { key: "Offered", label: "Offered", className: "offered" },
    { key: "Rejected", label: "Rejected", className: "rejected" },
];

const KanbanBoard = ({ applications }) => {
    return (
        <div className="kanban-board">
            {KANBAN_COLUMNS.map((col) => {
                const cards = applications.filter((app) => app.status === col.key);
                return (
                    <div key={col.key} className="kanban-column">
                        <div className="kanban-column-header">
                            <span className={`status-badge ${col.className}`}>{col.label}</span>
                            <span className="kanban-count">{cards.length}</span>
                        </div>
                        <div className="kanban-cards">
                            {cards.length === 0 ? (
                                <p className="kanban-empty">No applications</p>
                            ) : (
                                cards.map((app) => (
                                    <div key={app._id} className="kanban-card">
                                        <h4>{app.jobId?.title || "Unknown Job"}</h4>
                                        <p>{app.jobId?.company || "—"}</p>
                                        <Link to={`/job/${app.jobId?._id}`} className="kanban-link">
                                            View Job →
                                        </Link>
                                        <span className="kanban-date">
                                            {new Date(app.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default KanbanBoard;
