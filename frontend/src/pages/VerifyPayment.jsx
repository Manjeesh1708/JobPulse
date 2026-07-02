import React, { useContext, useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { AppContext } from "../context/AppContext";

const VerifyPayment = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isSignedIn, isLoaded } = useAuth();
    const { verifyStripePayment, syncAndLoadUser, userData } = useContext(AppContext);

    const [status, setStatus] = useState("verifying");
    const [message, setMessage] = useState("Verifying your payment...");

    const success = searchParams.get("success") === "true";
    const orderId = searchParams.get("orderId");
    const sessionId = searchParams.get("sessionId");
    const gateway = searchParams.get("gateway");

    useEffect(() => {
        const verify = async () => {
            if (!isLoaded) return;

            if (!isSignedIn) {
                setStatus("error");
                setMessage("Please sign in to verify your payment.");
                return;
            }

            if (gateway !== "stripe" || !orderId) {
                setStatus("error");
                setMessage("Invalid payment verification link.");
                return;
            }

            const result = await verifyStripePayment(orderId, success, sessionId);

            if (result.success) {
                setStatus("success");
                setMessage(result.message || "Payment verified successfully!");
                await syncAndLoadUser();
            } else {
                setStatus("error");
                setMessage(result.message || "Payment verification failed.");
            }
        };

        verify();
    }, [isLoaded, isSignedIn, orderId, success, sessionId, gateway]);

    useEffect(() => {
        if (status === "success") {
            const timer = setTimeout(() => {
                const redirect = userData?.role === "recruiter" ? "/recruiter-dashboard" : "/dashboard";
                navigate(redirect);
            }, 4000);
            return () => clearTimeout(timer);
        }
    }, [status, userData, navigate]);

    return (
        <div style={{ textAlign: "center", padding: "6rem 1rem", maxWidth: 500, margin: "0 auto" }}>
            {status === "verifying" && (
                <>
                    <div className="pulse" style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>⏳</div>
                    <h1 style={{ marginBottom: "1rem" }}>Verifying Payment</h1>
                    <p style={{ color: "var(--text-secondary)" }}>{message}</p>
                </>
            )}

            {status === "success" && (
                <>
                    <div style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>✅</div>
                    <h1 style={{ marginBottom: "1rem", color: "var(--color-success)" }}>Payment Successful!</h1>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>{message}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                        Redirecting to your dashboard...
                    </p>
                </>
            )}

            {status === "error" && (
                <>
                    <div style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>❌</div>
                    <h1 style={{ marginBottom: "1rem", color: "var(--color-danger)" }}>Verification Failed</h1>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>{message}</p>
                    <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
                        <Link to="/pricing" className="btn btn-primary">Try Again</Link>
                        <Link to="/" className="btn btn-secondary">Go Home</Link>
                    </div>
                </>
            )}
        </div>
    );
};

export default VerifyPayment;
