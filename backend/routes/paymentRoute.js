import express from "express";
import { checkoutStripe, verifyStripe, checkoutRazorpay, verifyRazorpay } from "../controllers/paymentController.js";
import { authUser } from "../middleware/auth.js";

const paymentRouter = express.Router();

paymentRouter.post("/stripe", authUser, checkoutStripe);
paymentRouter.post("/verifystripe", authUser, verifyStripe);
paymentRouter.post("/razorpay", authUser, checkoutRazorpay);
paymentRouter.post("/verifyrazorpay", authUser, verifyRazorpay);

export default paymentRouter;
