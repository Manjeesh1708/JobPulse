import express from "express";
import { syncUser, getProfile, updateProfile, uploadResume } from "../controllers/userController.js";
import { verifyClerkToken, authUser } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const userRouter = express.Router();

userRouter.post("/sync", verifyClerkToken, syncUser);
userRouter.get("/profile", authUser, getProfile);
userRouter.post("/update", authUser, updateProfile);
userRouter.post("/upload-resume", authUser, upload.single("resume"), uploadResume);

export default userRouter;
