import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { AppContext } from "../context/AppContext";

const ProtectedRoute = ({ children, allowedRole }) => {
    const { isLoaded, isSignedIn } = useAuth();
    const { userData } = useContext(AppContext);

    if (!isLoaded) {
        return (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "50vh" }}>
                <div className="pulse" style={{ fontSize: "1.2rem", fontWeight: "600", color: "#6366f1" }}>Loading...</div>
            </div>
        );
    }

    if (!isSignedIn) {
        return <Navigate to="/" replace />;
    }

    if (allowedRole && userData && userData.role !== allowedRole) {
        // Redirect standard users away from recruiter routes and vice versa
        return <Navigate to={userData.role === "recruiter" ? "/recruiter-dashboard" : "/dashboard"} replace />;
    }

    return children;
};

export default ProtectedRoute;
