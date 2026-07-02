import userModel from "../models/userModel.js";

// Sync user from Clerk to MongoDB
const syncUser = async (req, res) => {
    try {
        const { email, name, profileImage, role } = req.body;
        const clerkId = req.clerkId; // set by verifyClerkToken middleware

        if (!email) {
            return res.json({ success: false, message: "Email is required" });
        }

        let user = await userModel.findOne({ clerkId });

        if (user) {
            // User exists, update details if provided
            if (name) user.name = name;
            if (profileImage) user.profileImage = profileImage;
            // Only update role if it hasn't been set or changed explicitly
            if (role && (role === "candidate" || role === "recruiter")) {
                user.role = role;
            }
            await user.save();
        } else {
            // Create new user
            user = new userModel({
                clerkId,
                email,
                name: name || "",
                profileImage: profileImage || "",
                role: role || "candidate"
            });
            await user.save();
        }

        res.json({ success: true, message: "User synced successfully", user });
    } catch (error) {
        console.log("Error syncing user:", error);
        res.json({ success: false, message: error.message });
    }
};

// Get current user profile
const getProfile = async (req, res) => {
    try {
        const user = req.user || await userModel.findById(req.userId);

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, user });
    } catch (error) {
        console.log("Error getting profile:", error);
        res.json({ success: false, message: error.message });
    }
};

// Update user profile (role, resume URL, name)
const updateProfile = async (req, res) => {
    try {
        const { name, role, resumeUrl } = req.body;
        const updates = {};

        if (name !== undefined) updates.name = name;
        if (role !== undefined && ["candidate", "recruiter"].includes(role)) updates.role = role;
        if (resumeUrl !== undefined) updates.resumeUrl = resumeUrl;

        const user = await userModel.findByIdAndUpdate(req.userId, updates, { new: true });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, message: "Profile updated successfully", user });
    } catch (error) {
        console.log("Error updating profile:", error);
        res.json({ success: false, message: error.message });
    }
};

// Upload resume file (PDF/DOC)
const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.json({ success: false, message: "No file uploaded" });
        }

        const resumeUrl = `${req.protocol}://${req.get("host")}/uploads/resumes/${req.file.filename}`;
        const user = await userModel.findByIdAndUpdate(req.userId, { resumeUrl }, { new: true });

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        res.json({ success: true, message: "Resume uploaded successfully", user, resumeUrl });
    } catch (error) {
        console.log("Error uploading resume:", error);
        res.json({ success: false, message: error.message });
    }
};

export { syncUser, getProfile, updateProfile, uploadResume };
