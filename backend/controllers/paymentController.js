import Stripe from "stripe";
import razorpay from "razorpay";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

// Initialize payment gateways
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Prices in USD for Stripe, INR for Razorpay
const PRICES = {
    premium_candidate: {
        usd: 29,
        inr: 2400,
        name: "Premium Candidate Membership",
        description: "Get a featured badge on your profile and get noticed by top recruiters."
    },
    job_post_credits: {
        usd: 49,
        inr: 4000,
        name: "Recruiter Job Posting Credits Pack",
        description: "Add 5 additional job posting credits to your account."
    }
};

// Placing order using Stripe
const checkoutStripe = async (req, res) => {
    try {
        const { paymentType } = req.body;
        const { origin } = req.headers;

        if (!PRICES[paymentType]) {
            return res.json({ success: false, message: "Invalid payment type" });
        }

        const priceDetails = PRICES[paymentType];
        
        // Create a new order record
        const orderData = {
            userId: req.userId,
            amount: priceDetails.usd,
            paymentMethod: "Stripe",
            paymentType,
            payment: false,
        };

        const newOrder = new orderModel(orderData);
        await newOrder.save();

        const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify-payment?success=true&orderId=${newOrder._id}&sessionId={CHECKOUT_SESSION_ID}&gateway=stripe`,
            cancel_url: `${origin}/verify-payment?success=false&orderId=${newOrder._id}&gateway=stripe`,
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: priceDetails.name,
                            description: priceDetails.description
                        },
                        unit_amount: priceDetails.usd * 100 // in cents
                    },
                    quantity: 1
                }
            ],
            mode: "payment",
            metadata: { orderId: newOrder._id.toString(), userId: req.userId.toString() },
        });

        newOrder.stripeSessionId = session.id;
        await newOrder.save();

        res.json({ success: true, session_url: session.url });
    } catch (error) {
        console.log("Stripe Checkout Error:", error);
        res.json({ success: false, message: error.message });
    }
};

// Verify Stripe Payment
const verifyStripe = async (req, res) => {
    const { orderId, success, sessionId } = req.body;
    const userId = req.userId;

    try {
        if (success !== "true") {
            await orderModel.findByIdAndDelete(orderId);
            return res.json({ success: false, message: "Payment cancelled or failed" });
        }

        const order = await orderModel.findById(orderId);
        if (!order) {
            return res.json({ success: false, message: "Order not found" });
        }

        if (order.userId.toString() !== userId) {
            return res.json({ success: false, message: "Order does not belong to this user" });
        }

        if (order.payment) {
            return res.json({ success: true, message: "Payment already verified" });
        }

        const stripeSessionId = sessionId || order.stripeSessionId;
        if (stripeSessionId) {
            const session = await stripe.checkout.sessions.retrieve(stripeSessionId);
            if (session.payment_status !== "paid") {
                return res.json({ success: false, message: "Payment not completed with Stripe" });
            }
        }

        await orderModel.findByIdAndUpdate(orderId, { payment: true });

        if (order.paymentType === "premium_candidate") {
            await userModel.findByIdAndUpdate(userId, { isPremiumCandidate: true });
        } else if (order.paymentType === "job_post_credits") {
            await userModel.findByIdAndUpdate(userId, { $inc: { jobPostCredits: 5 } });
        }

        res.json({ success: true, message: "Payment verified successfully" });
    } catch (error) {
        console.log("Stripe Verification Error:", error);
        res.json({ success: false, message: error.message });
    }
};

// Placing order using Razorpay
const checkoutRazorpay = async (req, res) => {
    try {
        const { paymentType } = req.body;

        if (!PRICES[paymentType]) {
            return res.json({ success: false, message: "Invalid payment type" });
        }

        const priceDetails = PRICES[paymentType];

        const orderData = {
            userId: req.userId,
            amount: priceDetails.inr,
            paymentMethod: "Razorpay",
            paymentType,
            payment: false,
        };

        const newOrder = new orderModel(orderData);
        await newOrder.save();

        const options = {
            amount: priceDetails.inr * 100, // in paise
            currency: "INR",
            receipt: newOrder._id.toString()
        };

        await razorpayInstance.orders.create(options, (error, order) => {
            if (error) {
                console.log("Razorpay Order Creation Error:", error);
                return res.json({ success: false, message: error.message });
            } else {
                return res.json({ success: true, order });
            }
        });
    } catch (error) {
        console.log("Razorpay Checkout Error:", error);
        res.json({ success: false, message: error.message });
    }
};

// Verify Razorpay Payment
const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id } = req.body;
        const userId = req.userId;

        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id);
        
        if (orderInfo.status === "paid") {
            const orderId = orderInfo.receipt;
            const order = await orderModel.findById(orderId);

            if (!order) {
                return res.json({ success: false, message: "Order receipt not found" });
            }

            if (order.userId.toString() !== userId) {
                return res.json({ success: false, message: "Order does not belong to this user" });
            }

            if (order.payment) {
                return res.json({ success: true, message: "Payment already verified" });
            }

            // Update order status
            await orderModel.findByIdAndUpdate(orderId, { payment: true });

            // Apply benefits to user
            if (order.paymentType === "premium_candidate") {
                await userModel.findByIdAndUpdate(userId, { isPremiumCandidate: true });
            } else if (order.paymentType === "job_post_credits") {
                await userModel.findByIdAndUpdate(userId, { $inc: { jobPostCredits: 5 } });
            }

            res.json({ success: true, message: "Payment verified successfully" });
        } else {
            res.json({ success: false, message: "Payment not verified" });
        }
    } catch (error) {
        console.log("Razorpay Verification Error:", error);
        res.json({ success: false, message: error.message });
    }
};

export { checkoutStripe, verifyStripe, checkoutRazorpay, verifyRazorpay };
