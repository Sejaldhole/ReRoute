const mongoose = require("mongoose");

const REQUEST_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "completed",
];

const materialRequestSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true,
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    seeker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    requestedQuantity: {
      type: Number,
      required: [true, "Requested quantity is required"],
      validate: {
        validator: (val) => typeof val === "number" && Number.isFinite(val) && val > 0,
        message: "Requested quantity must be a positive number",
      },
    },
    unit: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, "Message must be at most 1000 characters"],
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: REQUEST_STATUSES,
        message: "Invalid request status",
      },
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

materialRequestSchema.index(
  { listing: 1, seeker: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["pending", "accepted"] },
    },
  }
);

module.exports = mongoose.model("MaterialRequest", materialRequestSchema);
module.exports.REQUEST_STATUSES = REQUEST_STATUSES;
