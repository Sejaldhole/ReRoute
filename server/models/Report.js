const mongoose = require("mongoose");

const REPORT_TARGET_TYPES = ["listing", "user"];
const REPORT_STATUSES = ["open", "reviewed", "resolved", "dismissed"];

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: REPORT_TARGET_TYPES,
      required: true,
    },
    targetListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      default: null,
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reason: {
      type: String,
      required: [true, "Report reason is required"],
      trim: true,
      minlength: [3, "Reason must be at least 3 characters"],
      maxlength: [160, "Reason must be at most 160 characters"],
    },
    details: {
      type: String,
      trim: true,
      maxlength: [1000, "Details must be at most 1000 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: "open",
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      maxlength: [1000, "Admin notes must be at most 1000 characters"],
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Report", reportSchema);
module.exports.REPORT_TARGET_TYPES = REPORT_TARGET_TYPES;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
