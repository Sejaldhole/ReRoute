const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const listingRoutes = require("./routes/listingRoutes");
const requestRoutes = require("./routes/requestRoutes");
const reportRoutes = require("./routes/reportRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const activityRoutes = require("./routes/activityRoutes");
const Listing = require("./models/Listing");
const MaterialRequest = require("./models/MaterialRequest");
const User = require("./models/User");

const app = express();
app.disable("x-powered-by");

// Middleware
const configuredOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || configuredOrigins.length === 0 || configuredOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Origin not allowed by CORS."));
        },
        methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);
app.use(express.json({ limit: "100kb" }));

// Test route
app.get("/", (req, res) => {
    res.send("Welcome to ReRoute API!");
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/activity", activityRoutes);

app.get("/api/impact", async (req, res) => {
    try {
        const [
            activeListings,
            completedExchanges,
            activeMembers,
            categoryDistribution,
        ] = await Promise.all([
            Listing.countDocuments({ status: "active", availableQuantity: { $gt: 0 } }),
            MaterialRequest.countDocuments({ status: "completed" }),
            User.countDocuments({ accountType: "user", status: "active" }),
            Listing.aggregate([
                { $match: { status: "active", availableQuantity: { $gt: 0 } } },
                { $group: { _id: "$category", listings: { $sum: 1 } } },
                { $sort: { listings: -1 } },
            ]),
        ]);

        return res.status(200).json({
            success: true,
            impact: {
                activeListings,
                completedExchanges,
                activeMembers,
                categoryDistribution: categoryDistribution.map((item) => ({
                    category: item._id,
                    listings: item.listings,
                })),
            },
        });
    } catch {
        return res.status(500).json({
            success: false,
            message: "Unable to load platform impact.",
        });
    }
});

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found.",
    });
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    const status =
        error instanceof SyntaxError && error.status === 400
            ? 400
            : error.status === 413
                ? 413
                : error.message === "Origin not allowed by CORS."
                    ? 403
                    : 500;

    return res.status(status).json({
        success: false,
        message:
            status === 400
                ? "Malformed JSON request."
                : status === 413
                    ? "Request payload is too large."
                    : status === 403
                        ? "Origin not allowed."
                        : "An unexpected server error occurred.",
    });
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`ReRoute server running on port ${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

module.exports = app;
