import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Dashboard from "./pages/Dashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import Pricing from "./pages/Pricing";
import VerifyPayment from "./pages/VerifyPayment";

function App() {
    return (
        <div className="app-container">
            <Navbar />
            <main>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/job/:jobId" element={<JobDetails />} />
                    <Route path="/pricing" element={<Pricing />} />
                    <Route path="/verify-payment" element={<VerifyPayment />} />
                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute allowedRole="candidate">
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/recruiter-dashboard"
                        element={
                            <ProtectedRoute allowedRole="recruiter">
                                <RecruiterDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/post-job"
                        element={
                            <ProtectedRoute allowedRole="recruiter">
                                <PostJob />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

export default App;
