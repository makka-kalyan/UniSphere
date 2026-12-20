import Razorpay from "razorpay";
import crypto from "node:crypto";
import UserModel from "../models/User.Models.js";
import dotenv from "dotenv";

dotenv.config();

const CREDIT_MAP = {
  49: 5,
  99: 12,
  199: 30,
  499: 90,
  999: 200,
};

const getRazorpayClient = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Razorpay environment variables are missing");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
};

// Create Razorpay order
export const createCreditsOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const amountValue = Number(req.body.amount);

    if (!Number.isFinite(amountValue) || !CREDIT_MAP[amountValue]) {
      return res.status(400).json({
        message: "Invalid credit plan",
      });
    }

    const credits = CREDIT_MAP[amountValue];
    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
      amount: amountValue * 100,
      currency: "INR",
      receipt: `uni_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`,
      notes: {
        userId: String(userId),
        credits: String(credits),
        amount: String(amountValue),
      },
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      credits,
    });
  } catch (error) {
    console.error("Razorpay order error:", error.message);

    return res.status(500).json({
      message: "Failed to create payment order",
    });
  }
};

// Verify Razorpay payment and add credits
export const verifyCreditsPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Missing payment verification details",
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keySecret) {
      throw new Error("Razorpay secret is missing");
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(razorpay_signature);

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      return res.status(400).json({
        message: "Invalid payment signature",
      });
    }

    const razorpay = getRazorpayClient();

    // Confirm the order belongs to the logged-in user.
    const order = await razorpay.orders.fetch(razorpay_order_id);

    if (
      String(order.notes?.userId) !== String(req.userId) ||
      order.currency !== "INR"
    ) {
      return res.status(403).json({
        message: "Payment order does not belong to this account",
      });
    }

    const amountInRupees = Number(order.amount) / 100;
    const credits = CREDIT_MAP[amountInRupees];

    if (
      !credits ||
      Number(order.notes?.credits) !== credits ||
      Number(order.notes?.amount) !== amountInRupees
    ) {
      return res.status(400).json({
        message: "Invalid payment order details",
      });
    }

    // Verify the actual payment with Razorpay.
    let payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      Number(payment.amount) !== Number(order.amount) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        message: "Payment details do not match the order",
      });
    }

    // Capture an authorized payment before adding credits.
    if (payment.status === "authorized") {
      payment = await razorpay.payments.capture(
        razorpay_payment_id,
        Number(order.amount),
        "INR",
      );
    }

    if (payment.status !== "captured") {
      return res.status(400).json({
        message: "Payment has not been captured",
      });
    }

    // Atomic, idempotent credit update.
    // A payment ID can add credits only once per user.
    const result = await UserModel.updateOne(
      {
        _id: req.userId,
        processedPaymentIds: { $ne: razorpay_payment_id },
      },
      {
        $inc: { credits },
        $addToSet: { processedPaymentIds: razorpay_payment_id },
        $set: { isCreditAvailable: true },
      },
    );

    if (result.matchedCount === 0) {
      const userExists = await UserModel.exists({ _id: req.userId });

      if (!userExists) {
        return res.status(404).json({
          message: "User account not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment was already verified",
        alreadyProcessed: true,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment verified and credits added",
      creditsAdded: credits,
    });
  } catch (error) {
    console.error("Razorpay verification error:", error.message);

    return res.status(500).json({
      message: "Payment verification failed",
    });
  }
};
