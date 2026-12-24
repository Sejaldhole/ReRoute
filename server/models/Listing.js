const mongoose = require("mongoose");

const LISTING_CATEGORIES = [
  "Wood",
  "Metal",
  "Plastic",
  "Paper and Cardboard",
  "Fabric and Textile",
  "Glass",
  "Electronics",
  "Construction Materials",
  "Other",
];

const LISTING_CONDITIONS = [
  "unused-surplus",
  "clean-offcuts",
  "gently-used",
  "salvaged",
];

const LISTING_UNITS = [
  "kg",
  "pieces",
  "liters",
  "meters",
  "sheets",
  "rolls",
  "boxes",
  "pallets",
];

const LISTING_STATUSES = ["active", "inactive", "removed"];

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Material title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [120, "Title must be at most 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Material description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description must be at most 2000 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: LISTING_CATEGORIES,
        message: "Invalid material category",
      },
    },
    materialType: {
      type: String,
      trim: true,
      maxlength: [100, "Material type must be at most 100 characters"],
      default: "",
    },
    condition: {
      type: String,
      required: [true, "Condition is required"],
      enum: {
        values: LISTING_CONDITIONS,
        message: "Invalid material condition",
      },
    },
    quantity: {
      type: Number,
      required: [true, "Total quantity is required"],
      validate: {
        validator: (val) => typeof val === "number" && Number.isFinite(val) && val > 0,
        message: "Quantity must be a positive number",
      },
    },
    availableQuantity: {
      type: Number,
      required: [true, "Available quantity is required"],
      min: [0, "Available quantity cannot be negative"],
      validate: {
        validator: function (val) {
          if (typeof val !== "number" || !Number.isFinite(val) || val < 0) {
            return false;
          }
          return val <= this.quantity;
        },
        message: "Available quantity cannot exceed total quantity",
      },
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      enum: {
        values: LISTING_UNITS,
        message: "Invalid measurement unit",
      },
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      default: 0,
      min: [0, "Price cannot be negative"],
    },
    location: {
      type: String,
      required: [true, "Pickup location is required"],
      trim: true,
      minlength: [2, "Location must be at least 2 characters"],
      maxlength: [140, "Location must be at most 140 characters"],
    },
    imageUrls: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) =>
          Array.isArray(arr) &&
          arr.length <= 6 &&
          arr.every((url) => typeof url === "string" && url.trim().length > 0),
        message: "Image URLs must be a list of up to 6 valid strings",
      },
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: {
        values: LISTING_STATUSES,
        message: "Invalid listing status",
      },
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Listing", listingSchema);
module.exports.LISTING_CATEGORIES = LISTING_CATEGORIES;
module.exports.LISTING_CONDITIONS = LISTING_CONDITIONS;
module.exports.LISTING_UNITS = LISTING_UNITS;
module.exports.LISTING_STATUSES = LISTING_STATUSES;
