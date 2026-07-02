import React, { useContext } from "react";
import { useAuth } from "@clerk/clerk-react";
import { AppContext } from "../context/AppContext";

const Pricing = () => {
    const { isSignedIn } = useAuth();
    const { userData, checkoutStripe, checkoutRazorpay } = useContext(AppContext);
    const showsSinglePlan =
        userData?.role === "candidate" || userData?.role === "recruiter";

    const handleStripe = (paymentType) => {
        if (!isSignedIn) return;
        checkoutStripe(paymentType);
    };

    const handleRazorpay = (paymentType) => {
        if (!isSignedIn) return;
        checkoutRazorpay(paymentType);
    };

    return (
        <section className="pricing-section">
            <h1 className="hero-title" style={{ fontSize: "2.75rem" }}>
                Simple, Transparent <span>Pricing</span>
            </h1>
            <p className="hero-subtitle" style={{ margin: "0 auto 1rem" }}>
                Upgrade your profile or boost your recruiting with flexible payment options.
            </p>

            {!isSignedIn && (
                <p style={{ color: "var(--color-warning)", marginBottom: "2rem" }}>
                    Please sign in to purchase a plan.
                </p>
            )}

            <div className={`pricing-grid ${showsSinglePlan ? "single-plan" : ""}`}>
                {(userData?.role === "candidate" || !userData) && (
                    <div className="pricing-card premium">
                        <p className="plan-name">Premium Candidate</p>
                        <div className="plan-price">
                            $29<span>/ one-time</span>
                        </div>
                        <ul className="plan-features">
                            <li>Featured Candidate badge on profile</li>
                            <li>Stand out to recruiters instantly</li>
                            <li>Priority visibility in applicant lists</li>
                            <li>Detailed application analytics</li>
                        </ul>
                        <div className="payment-gateway-buttons">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleStripe("premium_candidate")}
                                disabled={!isSignedIn || userData?.isPremiumCandidate}
                            >
                                {userData?.isPremiumCandidate ? "Already Premium" : "Pay with Stripe"}
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => handleRazorpay("premium_candidate")}
                                disabled={!isSignedIn || userData?.isPremiumCandidate}
                            >
                                Pay with Razorpay (₹2,400)
                            </button>
                        </div>
                    </div>
                )}

                {(userData?.role === "recruiter" || !userData) && (
                    <div className="pricing-card">
                        <p className="plan-name">Job Post Credits</p>
                        <div className="plan-price">
                            $49<span>/ pack</span>
                        </div>
                        <ul className="plan-features">
                            <li>5 additional job posting credits</li>
                            <li>Post featured job listings</li>
                            <li>Manage applicants in real-time</li>
                            <li>Credits never expire</li>
                        </ul>
                        <div className="payment-gateway-buttons">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => handleStripe("job_post_credits")}
                                disabled={!isSignedIn || userData?.role !== "recruiter"}
                            >
                                Pay with Stripe
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => handleRazorpay("job_post_credits")}
                                disabled={!isSignedIn || userData?.role !== "recruiter"}
                            >
                                Pay with Razorpay (₹4,000)
                            </button>
                        </div>
                        {isSignedIn && userData?.role === "candidate" && (
                            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "1rem" }}>
                                Switch to Recruiter role in the navbar to purchase credits.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Pricing;
