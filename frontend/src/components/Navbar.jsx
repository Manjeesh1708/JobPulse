import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    UserButton,
    SignedIn,
    SignedOut,
    SignInButton,
} from "@clerk/clerk-react";
import { AppContext } from "../context/AppContext";

const Navbar = () => {
    const { userData, updateProfile } = useContext(AppContext);
    const location = useLocation();

    const handleRoleSwitch = async () => {
        if (!userData) return;

        const nextRole =
            userData.role === "recruiter" ? "candidate" : "recruiter";

        await updateProfile({ role: nextRole });
    };

    // Helper to check active nav link
    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar-container">
            <Link to="/" className="logo">
                <span className="logo-mark">J</span>
                <span className="logo-word">JobPulse</span>
            </Link>

            <ul className="nav-menu">
                <li>
                    <Link
                        to="/jobs"
                        className={`nav-link ${isActive("/jobs") || isActive("/") ? "active" : ""
                            }`}
                    >
                        Find Jobs
                    </Link>
                </li>

                <li>
                    <Link
                        to="/pricing"
                        className={`nav-link ${isActive("/pricing") ? "active" : ""
                            }`}
                    >
                        Pricing
                    </Link>
                </li>

                {userData && (
                    <>
                        {userData.role === "candidate" ? (
                            <li>
                                <Link
                                    to="/dashboard"
                                    className={`nav-link ${isActive("/dashboard") ? "active" : ""
                                        }`}
                                >
                                    My Applications
                                </Link>
                            </li>
                        ) : (
                            <>
                                <li>
                                    <Link
                                        to="/recruiter-dashboard"
                                        className={`nav-link ${isActive("/recruiter-dashboard")
                                                ? "active"
                                                : ""
                                            }`}
                                    >
                                        Recruiter Console
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/post-job"
                                        className={`nav-link ${isActive("/post-job")
                                                ? "active"
                                                : ""
                                            }`}
                                    >
                                        Post Job
                                    </Link>
                                </li>
                            </>
                        )}
                    </>
                )}
            </ul>

            <div className="nav-actions">
                <SignedIn>
                    {userData && (
                        <button
                            onClick={handleRoleSwitch}
                            className="btn btn-secondary"
                            style={{
                                padding: "0.45rem 1rem",
                                fontSize: "0.8rem",
                                cursor: "pointer",
                            }}
                        >
                            Switch to{" "}
                            {userData.role === "recruiter"
                                ? "Candidate"
                                : "Recruiter"}
                        </button>
                    )}

                    <UserButton afterSignOutUrl="/" />
                </SignedIn>

                <SignedOut>
                    <SignInButton mode="modal">
                        <button
                            type="button"
                            className="btn btn-outline"
                            style={{
                                padding: "0.45rem 1.2rem",
                                fontSize: "0.85rem",
                            }}
                        >
                            Log in
                        </button>
                    </SignInButton>
                </SignedOut>
                <Link to="/jobs" className="btn btn-primary nav-cta">
                    Find jobs
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
