import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="footer-container">
            <div className="footer-brand">
                <Link to="/" className="logo">
                    <span className="logo-mark">J</span>
                    <span className="logo-word">JobPulse</span>
                </Link>
                <p>A clearer way to find meaningful work and hire exceptional people.</p>
            </div>
            <div className="footer-links">
                <Link to="/jobs">Browse jobs</Link>
                <Link to="/pricing">Pricing</Link>
                <a href="#privacy">Privacy</a>
            </div>
            <p className="footer-copy">&copy; {new Date().getFullYear()} JobPulse</p>
        </footer>
    );
};

export default Footer;
