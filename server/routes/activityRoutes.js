const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const Listing = require("../models/Listing");
const MaterialRequest = require("../models/MaterialRequest");

const router = express.Router();

// GET /api/activity/mine — Real activity feed for the authenticated user
router.get("/mine", protect, async (req, res) => {
  try {
    const userId = req.user._id;

    const [myListings, myRequests] = await Promise.all([
      Listing.find({ provider: userId, status: { $ne: "removed" } })
        .sort({ createdAt: -1 })
        .limit(10)
        .select("title category quantity unit status createdAt"),
      MaterialRequest.find({
        $or: [{ seeker: userId }, { provider: userId }],
      })
        .populate("listing", "title")
        .populate("seeker", "name")
        .populate("provider", "name")
        .sort({ updatedAt: -1 })
        .limit(15),
    ]);

    const activities = [];

    for (const l of myListings) {
      activities.push({
        id: `listing-${l._id}`,
        type: "listing_created",
        title: `Listing created: ${l.title}`,
        subtitle: `${l.quantity} ${l.unit} · ${l.category}`,
        status: l.status,
        timestamp: l.createdAt,
      });
    }

    for (const r of myRequests) {
      const isSeeker = r.seeker?._id?.toString() === userId.toString();
      const listingTitle = r.listing?.title || "Material listing";

      if (r.status === "pending") {
        activities.push({
          id: `req-${r._id}`,
          type: "request_submitted",
          title: isSeeker
            ? `Request submitted for ${listingTitle}`
            : `Received request for ${listingTitle}`,
          subtitle: `${r.requestedQuantity} ${r.unit} · ${isSeeker ? `to ${r.provider?.name || "Provider"}` : `from ${r.seeker?.name || "Seeker"}`}`,
          status: r.status,
          timestamp: r.createdAt,
        });
      } else if (r.status === "accepted" || r.status === "rejected") {
        activities.push({
          id: `req-${r._id}`,
          type: `request_${r.status}`,
          title: `Request ${r.status}: ${listingTitle}`,
          subtitle: `${r.requestedQuantity} ${r.unit}`,
          status: r.status,
          timestamp: r.updatedAt,
        });
      } else if (r.status === "completed") {
        activities.push({
          id: `req-${r._id}`,
          type: "exchange_completed",
          title: `Exchange completed: ${listingTitle}`,
          subtitle: `${r.requestedQuantity} ${r.unit}`,
          status: r.status,
          timestamp: r.updatedAt,
        });
      } else if (r.status === "cancelled") {
        activities.push({
          id: `req-${r._id}`,
          type: "request_cancelled",
          title: `Request cancelled: ${listingTitle}`,
          subtitle: `${r.requestedQuantity} ${r.unit}`,
          status: r.status,
          timestamp: r.updatedAt,
        });
      }
    }

    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return res.status(200).json({
      success: true,
      activities: activities.slice(0, 20),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load activity history.",
    });
  }
});

module.exports = router;
