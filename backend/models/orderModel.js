import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    amount: { type: Number, required: true },
    paymentMethod: { type: String, required: true }, // "Stripe" or "Razorpay"
    paymentType: { type: String, enum: ["premium_candidate", "job_post_credits"], required: true },
    payment: { type: Boolean, default: false },
    stripeSessionId: { type: String, default: "" },
    date: { type: Number, default: Date.now }
}, { timestamps: true });

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);

export default orderModel;
