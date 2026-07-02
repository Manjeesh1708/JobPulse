import React from "react";

const AnalyticsPanel = ({ analytics }) => {
    if (!analytics) return null;

    const { total, statusCounts, responseRate, avgResponseDays, offerRate, monthlyTrend } = analytics;
    const maxStatus = Math.max(...Object.values(statusCounts), 1);
    const maxMonthly = Math.max(...Object.values(monthlyTrend), 1);

    return (
        <div className="analytics-panel">
            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon blue">📊</div>
                    <div>
                        <p className="stat-number">{responseRate}%</p>
                        <p className="stat-label">Response Rate</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon purple">⏱️</div>
                    <div>
                        <p className="stat-number">{avgResponseDays}d</p>
                        <p className="stat-label">Avg. Response Time</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">🎯</div>
                    <div>
                        <p className="stat-number">{offerRate}%</p>
                        <p className="stat-label">Offer Rate</p>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue">📨</div>
                    <div>
                        <p className="stat-number">{total}</p>
                        <p className="stat-label">Total Applications</p>
                    </div>
                </div>
            </div>

            <div className="analytics-charts">
                <div className="analytics-chart-card">
                    <h3>Applications by Status</h3>
                    <div className="bar-chart">
                        {Object.entries(statusCounts).map(([status, count]) => (
                            <div key={status} className="bar-row">
                                <span className="bar-label">{status}</span>
                                <div className="bar-track">
                                    <div
                                        className={`bar-fill bar-${status.toLowerCase()}`}
                                        style={{ width: `${(count / maxStatus) * 100}%` }}
                                    />
                                </div>
                                <span className="bar-value">{count}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="analytics-chart-card">
                    <h3>Applications Over Time</h3>
                    {Object.keys(monthlyTrend).length === 0 ? (
                        <p style={{ color: "var(--text-muted)", padding: "1rem 0" }}>No data yet</p>
                    ) : (
                        <div className="bar-chart">
                            {Object.entries(monthlyTrend).map(([month, count]) => (
                                <div key={month} className="bar-row">
                                    <span className="bar-label">{month}</span>
                                    <div className="bar-track">
                                        <div
                                            className="bar-fill bar-applied"
                                            style={{ width: `${(count / maxMonthly) * 100}%` }}
                                        />
                                    </div>
                                    <span className="bar-value">{count}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPanel;
