const express = require("express");
const mongoose = require("mongoose");
const { protect } = require("../middleware/authMiddleware");
const Report = require("../models/Report");
const Listing = require("../models/Listing");
const User = require("../models/User");

const router = express.Router();

router.use(protect);

// POST /api/reports — Allow authenticated users to report a listing or user
router.post("/", async (req, res) => {
  try {
    const {
      targetType,
      targetId,
      reason,
      description = "",
      details = "",
    } = req.body || {};

    if (!["listing", "user"].includes(targetType)) {
      return res.status(400).json({
        success: false,
        message: "targetType must be 'listing' or 'user'.",
      });
    }

    if (!targetId || !mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        success: false,
        message: "Valid targetId is required.",
      });
    }

    if (!reason || reason.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Report reason must be at least 3 characters.",
      });
    }

    if (reason.trim().length > 160) {
      return res.status(400).json({
        success: false,
        message: "Report reason must be at most 160 characters.",
      });
    }

    const reportText = (description || details || "").trim();
    if (reportText.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Report details must be at most 1000 characters.",
      });
    }

    if (targetType === "listing") {
      const listing = await Listing.findById(targetId).select("_id provider status");
      if (!listing || listing.status === "removed") {
        return res.status(404).json({
          success: false,
          message: "Listing not found.",
        });
      }
      if (listing.provider.toString() === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: "You cannot report your own listing.",
        });
      }
    } else {
      const targetUser = await User.findById(targetId).select("_id accountType");
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }
      if (targetUser._id.toString() === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: "You cannot report your own account.",
        });
      }
    }

    const duplicate = await Report.findOne({
      reporter: req.user._id,
      status: { $in: ["open", "reviewed"] },
      ...(targetType === "listing"
        ? { targetListing: targetId }
        : { targetUser: targetId }),
    }).select("_id");

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "You already have an active report for this target.",
      });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType,
      targetListing: targetType === "listing" ? targetId : null,
      targetUser: targetType === "user" ? targetId : null,
      reason: reason.trim(),
      details: reportText,
    });

    return res.status(201).json({
      success: true,
      message: "Report submitted for administrator review.",
      report,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to submit report.",
    });
  }
});

// GET /api/reports/mine — Return reports submitted by current user
router.get("/mine", async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.user._id })
      .populate("targetListing", "title category status")
      .populate("targetUser", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reports,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load your reports.",
    });
  }
});

module.exports = router;
