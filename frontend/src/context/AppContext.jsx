import React, { createContext, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useUser, useAuth } from "@clerk/clerk-react";

export const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
    const { user: clerkUser, isSignedIn } = useUser();
    const { getToken } = useAuth();

    const [jobs, setJobs] = useState([]);
    const [userData, setUserData] = useState(null);
    const [applications, setApplications] = useState([]);
    const [recruiterApplications, setRecruiterApplications] = useState([]);
    const [recruiterJobs, setRecruiterJobs] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filter states
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedJobType, setSelectedJobType] = useState("");
    const [sortType, setSortType] = useState("latest");
    const [salaryMin, setSalaryMin] = useState("");
    const [salaryMax, setSalaryMax] = useState("");
    const [analytics, setAnalytics] = useState(null);

    // Fetch all jobs
    const fetchJobs = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams();
            if (search) queryParams.append("search", search);
            if (location) queryParams.append("location", location);
            if (selectedCategory) queryParams.append("category", selectedCategory);
            if (selectedJobType) queryParams.append("jobType", selectedJobType);
            if (sortType) queryParams.append("sort", sortType);
            if (salaryMin) queryParams.append("salaryMin", salaryMin);
            if (salaryMax) queryParams.append("salaryMax", salaryMax);

            const response = await axios.get(`${backendUrl}/api/job/list?${queryParams.toString()}`);
            if (response.data.success) {
                setJobs(response.data.jobs);
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Error fetching jobs:", error);
            toast.error("Failed to load jobs");
        } finally {
            setLoading(false);
        }
    };

    // Sync user with MongoDB and load profile
    const syncAndLoadUser = async () => {
        if (!isSignedIn || !clerkUser) return;

        try {
            const token = await getToken();
            
            // 1. Sync User details
            const syncResponse = await axios.post(
                `${backendUrl}/api/user/sync`,
                {
                    email: clerkUser.primaryEmailAddress?.emailAddress,
                    name: clerkUser.fullName || clerkUser.username || "",
                    profileImage: clerkUser.imageUrl || "",
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (syncResponse.data.success) {
                setUserData(syncResponse.data.user);
                
                // 2. Fetch/Load profile benefits (credits, premium status, resume)
                await loadUserProfile(token);
            }
        } catch (error) {
            console.error("Sync user error:", error);
            toast.error("Error syncing account details");
        }
    };

    const loadUserProfile = async (token) => {
        try {
            const authToken = token || (await getToken());
            if (!authToken) return;

            const response = await axios.get(`${backendUrl}/api/user/profile`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (response.data.success) {
                setUserData(response.data.user);
                
                // Fetch context specific to role
                if (response.data.user.role === "candidate") {
                    fetchCandidateApplications(authToken);
                    if (response.data.user.isPremiumCandidate) {
                        fetchCandidateAnalytics(authToken);
                    }
                } else if (response.data.user.role === "recruiter") {
                    fetchRecruiterApplications(authToken);
                }
            }
        } catch (error) {
            console.error("Error loading user profile:", error);
        }
    };

    // Update profile (e.g. role or resume URL)
    const updateProfile = async (updates) => {
        try {
            const token = await getToken();
            const response = await axios.post(`${backendUrl}/api/user/update`, updates, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (response.data.success) {
                setUserData(response.data.user);
                toast.success(response.data.message);
                
                // Reload profile data (updates roles, resumes)
                await syncAndLoadUser();
            } else {
                toast.error(response.data.message);
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("Profile update failed");
        }
    };

    // Candidate: Fetch applications
    const fetchCandidateApplications = async (token) => {
        try {
            const authToken = token || (await getToken());
            const response = await axios.get(`${backendUrl}/api/job/applications/candidate`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (response.data.success) {
                setApplications(response.data.applications);
            }
        } catch (error) {
            console.error("Error fetching applications:", error);
        }
    };

    // Candidate: Fetch premium analytics
    const fetchCandidateAnalytics = async (token) => {
        try {
            const authToken = token || (await getToken());
            const response = await axios.get(`${backendUrl}/api/job/analytics/candidate`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (response.data.success) {
                setAnalytics(response.data.analytics);
            }
        } catch (error) {
            console.error("Error fetching analytics:", error);
        }
    };

    // Upload resume PDF
    const uploadResumeFile = async (file) => {
        try {
            const token = await getToken();
            const formData = new FormData();
            formData.append("resume", file);

            const response = await axios.post(`${backendUrl}/api/user/upload-resume`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.data.success) {
                setUserData(response.data.user);
                toast.success(response.data.message);
                return true;
            }
            toast.error(response.data.message);
            return false;
        } catch (error) {
            console.error("Error uploading resume:", error);
            toast.error("Resume upload failed");
            return false;
        }
    };

    // Candidate: Apply for job
    const applyToJob = async (jobId) => {
        try {
            if (!isSignedIn) {
                toast.warning("Please sign in to apply for this job");
                return false;
            }

            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/job/apply/${jobId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success(response.data.message);
                fetchCandidateApplications(token);
                return true;
            } else {
                toast.error(response.data.message);
                return false;
            }
        } catch (error) {
            console.error("Error applying:", error);
            toast.error("Application failed");
            return false;
        }
    };

    // Recruiter: Fetch applicants & jobs
    const fetchRecruiterApplications = async (token) => {
        try {
            const authToken = token || (await getToken());
            const response = await axios.get(`${backendUrl}/api/job/applications/recruiter`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });

            if (response.data.success) {
                setRecruiterApplications(response.data.applications);
                setRecruiterJobs(response.data.jobs);
            }
        } catch (error) {
            console.error("Error fetching recruiter applications:", error);
        }
    };

    // Recruiter: Post a Job
    const postJob = async (jobDetails) => {
        try {
            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/job/post`,
                jobDetails,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success(response.data.message);
                await syncAndLoadUser(); // updates remaining credits
                fetchJobs(); // refresh job listings
                return true;
            } else {
                toast.error(response.data.message);
                return false;
            }
        } catch (error) {
            console.error("Error posting job:", error);
            toast.error("Job posting failed");
            return false;
        }
    };

    // Recruiter: Update applicant status
    const updateApplicationStatus = async (applicationId, status) => {
        try {
            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/job/applications/status`,
                { applicationId, status },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success(response.data.message);
                fetchRecruiterApplications(token);
                return true;
            } else {
                toast.error(response.data.message);
                return false;
            }
        } catch (error) {
            console.error("Error updating application status:", error);
            toast.error("Failed to update status");
            return false;
        }
    };

    // Fetch single job details
    const fetchJobDetails = async (jobId) => {
        try {
            const response = await axios.get(`${backendUrl}/api/job/details/${jobId}`);
            if (response.data.success) {
                return response.data.job;
            }
            toast.error(response.data.message);
            return null;
        } catch (error) {
            console.error("Error fetching job details:", error);
            toast.error("Failed to load job details");
            return null;
        }
    };

    // Stripe checkout
    const checkoutStripe = async (paymentType) => {
        try {
            if (!isSignedIn) {
                toast.warning("Please sign in to continue");
                return false;
            }

            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/payment/stripe`,
                { paymentType },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (response.data.success) {
                window.location.href = response.data.session_url;
                return true;
            }

            toast.error(response.data.message);
            return false;
        } catch (error) {
            console.error("Stripe checkout error:", error);
            toast.error("Stripe checkout failed");
            return false;
        }
    };

    const verifyStripePayment = async (orderId, success, sessionId) => {
        try {
            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/payment/verifystripe`,
                { orderId, success: String(success), sessionId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            console.error("Stripe verify error:", error);
            return { success: false, message: "Verification failed" };
        }
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const checkoutRazorpay = async (paymentType) => {
        try {
            if (!isSignedIn) {
                toast.warning("Please sign in to continue");
                return false;
            }

            const loaded = await loadRazorpayScript();
            if (!loaded) {
                toast.error("Failed to load Razorpay");
                return false;
            }

            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/payment/razorpay`,
                { paymentType },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (!response.data.success) {
                toast.error(response.data.message);
                return false;
            }

            const order = response.data.order;
            const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

            return new Promise((resolve) => {
                const options = {
                    key: razorpayKey,
                    amount: order.amount,
                    currency: order.currency,
                    order_id: order.id,
                    name: "JobPulse",
                    description: "Premium membership or job credits",
                    handler: async (paymentResponse) => {
                        const verifyResult = await verifyRazorpayPayment(paymentResponse.razorpay_order_id);
                        if (verifyResult.success) {
                            toast.success(verifyResult.message);
                            await syncAndLoadUser();
                        } else {
                            toast.error(verifyResult.message);
                        }
                        resolve(verifyResult.success);
                    },
                    theme: { color: "#6366f1" },
                    modal: {
                        ondismiss: () => resolve(false),
                    },
                };

                const razorpay = new window.Razorpay(options);
                razorpay.open();
            });
        } catch (error) {
            console.error("Razorpay checkout error:", error);
            toast.error("Razorpay checkout failed");
            return false;
        }
    };

    const verifyRazorpayPayment = async (razorpay_order_id) => {
        try {
            const token = await getToken();
            const response = await axios.post(
                `${backendUrl}/api/payment/verifyrazorpay`,
                { razorpay_order_id },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            return response.data;
        } catch (error) {
            console.error("Razorpay verify error:", error);
            return { success: false, message: "Verification failed" };
        }
    };

    // Sync on Clerk user load/login status change
    useEffect(() => {
        if (isSignedIn) {
            syncAndLoadUser();
        } else {
            setUserData(null);
            setApplications([]);
            setRecruiterApplications([]);
            setRecruiterJobs([]);
            setAnalytics(null);
        }
    }, [isSignedIn, clerkUser]);

    // Fetch jobs list on filters change
    useEffect(() => {
        fetchJobs();
    }, [search, location, selectedCategory, selectedJobType, sortType, salaryMin, salaryMax]);

    const value = {
        backendUrl,
        jobs,
        userData,
        applications,
        recruiterApplications,
        recruiterJobs,
        loading,
        analytics,
        fetchJobs,
        fetchJobDetails,
        fetchCandidateAnalytics,
        fetchCandidateApplications,
        updateProfile,
        uploadResumeFile,
        applyToJob,
        postJob,
        updateApplicationStatus,
        fetchRecruiterApplications,
        syncAndLoadUser,
        checkoutStripe,
        checkoutRazorpay,
        verifyStripePayment,
        verifyRazorpayPayment,
        
        // Filters & Search
        search, setSearch,
        location, setLocation,
        selectedCategory, setSelectedCategory,
        selectedJobType, setSelectedJobType,
        sortType, setSortType,
        salaryMin, setSalaryMin,
        salaryMax, setSalaryMax,
        getToken
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};
