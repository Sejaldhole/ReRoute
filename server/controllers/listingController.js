const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const MaterialRequest = require("../models/MaterialRequest");

const { LISTING_CATEGORIES, LISTING_CONDITIONS, LISTING_UNITS } = Listing;
const EDITABLE_STATUSES = ["active", "inactive"];
const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
  qty_desc: { availableQuantity: -1, createdAt: -1 },
};

const parseImageUrls = (input) => {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((u) => String(u).trim()).filter(Boolean);
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
  }
  return [];
};

const isValidHttpUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

// GET /api/listings (Seeker discovery: only active listings with availableQuantity > 0)
const getPublicListings = async (req, res) => {
  try {
    const {
      search = "",
      category = "all",
      condition = "all",
      location = "",
      minPrice,
      maxPrice,
      page = 1,
      limit = 9,
      sort = "newest",
    } = req.query;

    const queryFilter = {
      status: "active",
      availableQuantity: { $gt: 0 },
    };

    if (category && category !== "all") {
      if (!LISTING_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }
      queryFilter.category = category;
    }

    if (condition && condition !== "all") {
      if (!LISTING_CONDITIONS.includes(condition)) {
        return res.status(400).json({
          success: false,
          message: "Invalid condition filter.",
        });
      }
      queryFilter.condition = condition;
    }

    if (location && location.trim()) {
      const escapedLoc = location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      queryFilter.location = new RegExp(escapedLoc, "i");
    }

    const hasMin = minPrice !== undefined && minPrice !== "";
    const hasMax = maxPrice !== undefined && maxPrice !== "";
    let parsedMin;
    let parsedMax;

    if (hasMin) {
      parsedMin = Number(minPrice);
      if (!Number.isFinite(parsedMin) || parsedMin < 0) {
        return res.status(400).json({
          success: false,
          message: "minPrice must be a non-negative number.",
        });
      }
    }

    if (hasMax) {
      parsedMax = Number(maxPrice);
      if (!Number.isFinite(parsedMax) || parsedMax < 0) {
        return res.status(400).json({
          success: false,
          message: "maxPrice must be a non-negative number.",
        });
      }
    }

    if (hasMin && hasMax && parsedMin > parsedMax) {
      return res.status(400).json({
        success: false,
        message: "minPrice cannot be greater than maxPrice.",
      });
    }

    if (hasMin || hasMax) {
      queryFilter.price = {};
      if (hasMin) queryFilter.price.$gte = parsedMin;
      if (hasMax) queryFilter.price.$lte = parsedMax;
    }

    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedSearch, "i");
      queryFilter.$or = [
        { title: regex },
        { description: regex },
        { materialType: regex },
        { location: regex },
      ];
    }

    if (!Object.prototype.hasOwnProperty.call(SORT_OPTIONS, sort)) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option.",
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Listing.find(queryFilter)
        .populate("provider", "name organizationName")
        .sort(SORT_OPTIONS[sort])
        .skip(skip)
        .limit(limitNum),
      Listing.countDocuments(queryFilter),
    ]);

    return res.status(200).json({
      success: true,
      listings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load surplus listings.",
    });
  }
};

// POST /api/listings
const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      materialType,
      condition,
      quantity,
      availableQuantity,
      unit,
      price,
      location,
      imageUrls,
      status,
    } = req.body || {};

    const numQuantity = Number(quantity);
    if (!Number.isFinite(numQuantity) || numQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive number.",
      });
    }

    const numAvailable =
      availableQuantity === undefined || availableQuantity === ""
        ? numQuantity
        : Number(availableQuantity);
    if (!Number.isFinite(numAvailable) || numAvailable < 0) {
      return res.status(400).json({
        success: false,
        message: "Available quantity must be 0 or greater.",
      });
    }
    if (numAvailable > numQuantity) {
      return res.status(400).json({
        success: false,
        message: "Available quantity cannot exceed total quantity.",
      });
    }

    const numPrice = price === undefined || price === "" ? 0 : Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative.",
      });
    }

    const parsedStatus = status || "active";
    if (!EDITABLE_STATUSES.includes(parsedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Listing status must be 'active' or 'inactive'.",
      });
    }

    const cleanedImages = parseImageUrls(imageUrls);
    if (cleanedImages.some((url) => !isValidHttpUrl(url))) {
      return res.status(400).json({
        success: false,
        message: "All image URLs must be valid http:// or https:// links.",
      });
    }

    const listing = await Listing.create({
      title,
      description,
      category,
      materialType: typeof materialType === "string" ? materialType.trim() : "",
      condition,
      quantity: numQuantity,
      availableQuantity: numAvailable,
      unit,
      price: numPrice,
      location,
      imageUrls: cleanedImages,
      status: parsedStatus,
      provider: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Surplus listing created successfully.",
      listing,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors)[0]?.message;
      return res.status(400).json({
        success: false,
        message: firstMessage || "Invalid listing data.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Unable to create listing. Please try again.",
    });
  }
};

// GET /api/listings/mine
const getMyListings = async (req, res) => {
  try {
    const { search = "", category = "all", status = "all", page = 1, limit = 8 } =
      req.query;

    const baseFilter = {
      provider: req.user._id,
      status: { $ne: "removed" },
    };

    const queryFilter = { ...baseFilter };

    if (status && status !== "all") {
      if (!EDITABLE_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter.",
        });
      }
      queryFilter.status = status;
    }

    if (category && category !== "all") {
      if (!LISTING_CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter.",
        });
      }
      queryFilter.category = category;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      queryFilter.$or = [
        { title: regex },
        { description: regex },
        { materialType: regex },
        { location: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 8));
    const skip = (pageNum - 1) * limitNum;

    const [listings, filteredTotal, allProviderListings, completedCount] =
      await Promise.all([
        Listing.find(queryFilter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum),
        Listing.countDocuments(queryFilter),
        Listing.find(baseFilter).select("status availableQuantity"),
        MaterialRequest.countDocuments({
          provider: req.user._id,
          status: "completed",
        }),
      ]);

    const summary = allProviderListings.reduce(
      (acc, item) => {
        acc.totalListings += 1;
        if (item.status === "active") {
          acc.activeListings += 1;
          acc.availableMaterialQuantity += item.availableQuantity || 0;
        }
        return acc;
      },
      {
        totalListings: 0,
        activeListings: 0,
        availableMaterialQuantity: 0,
        completedExchanges: completedCount,
      }
    );

    return res.status(200).json({
      success: true,
      listings,
      summary,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / limitNum)),
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load your listings.",
    });
  }
};

// GET /api/listings/:id
const getListingById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID.",
      });
    }

    const listing = await Listing.findById(id).populate(
      "provider",
      "name organizationName"
    );

    if (!listing || listing.status === "removed") {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    const isOwner = listing.provider._id.toString() === req.user._id.toString();
    if (listing.status === "inactive" && !isOwner && req.user.accountType !== "admin") {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    return res.status(200).json({
      success: true,
      listing,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch listing.",
    });
  }
};

// PUT /api/listings/:id
const updateListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID.",
      });
    }

    const listing = await Listing.findById(id);
    if (!listing || listing.status === "removed") {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    if (listing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only edit your own listings.",
      });
    }

    const {
      title,
      description,
      category,
      materialType,
      condition,
      quantity,
      availableQuantity,
      unit,
      price,
      location,
      imageUrls,
      status,
    } = req.body || {};

    const nextQuantity =
      quantity !== undefined ? Number(quantity) : listing.quantity;
    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive number.",
      });
    }

    const nextAvailable =
      availableQuantity !== undefined
        ? Number(availableQuantity)
        : listing.availableQuantity;
    if (!Number.isFinite(nextAvailable) || nextAvailable < 0) {
      return res.status(400).json({
        success: false,
        message: "Available quantity must be 0 or greater.",
      });
    }
    if (nextAvailable > nextQuantity) {
      return res.status(400).json({
        success: false,
        message: "Available quantity cannot exceed total quantity.",
      });
    }

    const acceptedQuantity = await MaterialRequest.aggregate([
      {
        $match: {
          listing: listing._id,
          status: "accepted",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$requestedQuantity" },
        },
      },
    ]);

    const reservedQuantity = acceptedQuantity[0]?.total || 0;
    if (reservedQuantity + nextAvailable > nextQuantity) {
      return res.status(400).json({
        success: false,
        message: `Total quantity must cover ${reservedQuantity} accepted units plus ${nextAvailable} currently available units.`,
      });
    }

    const nextPrice = price !== undefined ? Number(price) : listing.price;
    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price cannot be negative.",
      });
    }

    if (status !== undefined && !EDITABLE_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Listing status can only be 'active' or 'inactive'.",
      });
    }

    if (category !== undefined && !LISTING_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material category.",
      });
    }

    if (condition !== undefined && !LISTING_CONDITIONS.includes(condition)) {
      return res.status(400).json({
        success: false,
        message: "Invalid material condition.",
      });
    }

    if (unit !== undefined && !LISTING_UNITS.includes(unit)) {
      return res.status(400).json({
        success: false,
        message: "Invalid measurement unit.",
      });
    }

    if (imageUrls !== undefined) {
      const cleanedImages = parseImageUrls(imageUrls);
      if (cleanedImages.some((url) => !isValidHttpUrl(url))) {
        return res.status(400).json({
          success: false,
          message: "All image URLs must be valid http:// or https:// links.",
        });
      }
      listing.imageUrls = cleanedImages;
    }

    if (title !== undefined) listing.title = title;
    if (description !== undefined) listing.description = description;
    if (category !== undefined) listing.category = category;
    if (materialType !== undefined) listing.materialType = String(materialType).trim();
    if (condition !== undefined) listing.condition = condition;
    listing.quantity = nextQuantity;
    listing.availableQuantity = nextAvailable;
    if (unit !== undefined) listing.unit = unit;
    listing.price = nextPrice;
    if (location !== undefined) listing.location = location;
    if (status !== undefined) listing.status = status;

    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      listing,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors)[0]?.message;
      return res.status(400).json({
        success: false,
        message: firstMessage || "Invalid listing update.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Unable to update listing.",
    });
  }
};

// DELETE /api/listings/:id
const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID.",
      });
    }

    const listing = await Listing.findById(id);
    if (!listing || listing.status === "removed") {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    if (listing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only delete your own listings.",
      });
    }

    listing.status = "removed";
    await listing.save();

    return res.status(200).json({
      success: true,
      message: "Listing removed successfully.",
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to delete listing.",
    });
  }
};

module.exports = {
  getPublicListings,
  createListing,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
};
