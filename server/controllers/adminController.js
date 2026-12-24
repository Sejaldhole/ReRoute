const mongoose = require("mongoose");
const User = require("../models/User");
const Listing = require("../models/Listing");
const MaterialRequest = require("../models/MaterialRequest");
const Report = require("../models/Report");
const { createNotification } = require("./notificationController");

// GET /api/admin/dashboard
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      suspendedUsers,
      totalActiveListings,
      totalRequests,
      completedExchanges,
      openReports,
      activeQtyAgg,
      categoryAgg,
      requestStatusAgg,
      recentUsers,
      recentListings,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments({ accountType: "user" }),
      User.countDocuments({ accountType: "user", status: "suspended" }),
      Listing.countDocuments({ status: "active" }),
      MaterialRequest.countDocuments(),
      MaterialRequest.countDocuments({ status: "completed" }),
      Report.countDocuments({ status: "open" }),
      Listing.aggregate([
        { $match: { status: "active" } },
        { $group: { _id: null, totalAvailable: { $sum: "$availableQuantity" } } },
      ]),
      Listing.aggregate([
        { $match: { status: { $ne: "removed" } } },
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 },
            availableQuantity: { $sum: "$availableQuantity" },
          },
        },
        { $sort: { count: -1 } },
      ]),
      MaterialRequest.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      User.find({ accountType: "user" })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name email status createdAt"),
      Listing.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("provider", "name")
        .select("title category status createdAt provider"),
      MaterialRequest.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("listing", "title")
        .populate("seeker", "name")
        .select("status requestedQuantity unit createdAt listing seeker"),
    ]);

    const totalAvailableMaterialQuantity =
      activeQtyAgg[0]?.totalAvailable || 0;

    const categoryDistribution = categoryAgg.map((c) => ({
      category: c._id,
      count: c.count,
      availableQuantity: c.availableQuantity,
    }));

    const requestStatusDistribution = requestStatusAgg.map((r) => ({
      status: r._id,
      count: r.count,
    }));

    const recentActivity = [
      ...recentUsers.map((u) => ({
        id: `user-${u._id}`,
        type: "user",
        title: `New user registered: ${u.name}`,
        subtitle: u.email,
        status: u.status || "active",
        createdAt: u.createdAt,
      })),
      ...recentListings.map((l) => ({
        id: `listing-${l._id}`,
        type: "listing",
        title: `Listing posted: ${l.title}`,
        subtitle: `${l.category} · by ${l.provider?.name || "Provider"}`,
        status: l.status,
        createdAt: l.createdAt,
      })),
      ...recentRequests.map((r) => ({
        id: `request-${r._id}`,
        type: "request",
        title: `Material request: ${r.requestedQuantity} ${r.unit} of ${r.listing?.title || "Listing"}`,
        subtitle: `by ${r.seeker?.name || "Seeker"}`,
        status: r.status,
        createdAt: r.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        suspendedUsers,
        totalActiveListings,
        totalRequests,
        completedExchanges,
        openReports,
        totalAvailableMaterialQuantity,
      },
      categoryDistribution,
      requestStatusDistribution,
      recentActivity,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load admin dashboard metrics.",
    });
  }
};

// GET /api/admin/users
const getAdminUsers = async (req, res) => {
  try {
    const { search = "", status = "all", page = 1, limit = 10 } = req.query;
    const filter = { accountType: "user" };

    if (status && status !== "all") {
      if (!["active", "suspended"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user status filter.",
        });
      }
      filter.status = status;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { name: regex },
        { email: regex },
        { organizationName: regex },
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .select("name email phone organizationName accountType status createdAt"),
      User.countDocuments(filter),
    ]);

    const userIds = users.map((u) => u._id);
    const listingCounts = await Listing.aggregate([
      { $match: { provider: { $in: userIds }, status: { $ne: "removed" } } },
      { $group: { _id: "$provider", count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(
      listingCounts.map((c) => [c._id.toString(), c.count])
    );

    const enrichedUsers = users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      organizationName: u.organizationName,
      accountType: u.accountType,
      status: u.status || "active",
      createdAt: u.createdAt,
      listingCount: countMap[u._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      users: enrichedUsers,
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
      message: "Unable to load users.",
    });
  }
};

// PATCH /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["active", "suspended"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'active' or 'suspended'.",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.accountType === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrator accounts cannot be suspended here.",
      });
    }

    user.status = status;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${status === "suspended" ? "suspended" : "reactivated"} successfully.`,
      user: user.toSafeObject(),
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to update user status.",
    });
  }
};

// GET /api/admin/listings
const getAdminListings = async (req, res) => {
  try {
    const { search = "", category = "all", status = "all", page = 1, limit = 10 } =
      req.query;
    const filter = {};

    if (status && status !== "all") {
      if (!["active", "inactive", "removed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid listing status filter.",
        });
      }
      filter.status = status;
    }

    if (category && category !== "all") {
      if (!Listing.schema.path("category").enumValues.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid material category filter.",
        });
      }
      filter.category = category;
    }

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ title: regex }, { location: regex }, { materialType: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [listings, total] = await Promise.all([
      Listing.find(filter)
        .populate("provider", "name email organizationName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Listing.countDocuments(filter),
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
      message: "Unable to load listings.",
    });
  }
};

// PATCH /api/admin/listings/:id/remove
const removeAdminListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID.",
      });
    }

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    listing.status = "removed";
    await listing.save();

    await createNotification({
      recipient: listing.provider,
      title: "Listing Removed by Admin",
      message: `Your listing "${listing.title}" was removed by a platform administrator.`,
      type: "moderation_action",
    });

    return res.status(200).json({
      success: true,
      message: "Listing removed by administrator.",
      listing,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to remove listing.",
    });
  }
};

// PATCH /api/admin/listings/:id/restore
const restoreAdminListing = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID.",
      });
    }

    const listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    listing.status = "active";
    await listing.save();

    await createNotification({
      recipient: listing.provider,
      title: "Listing Restored",
      message: `Your listing "${listing.title}" was restored to active status by an administrator.`,
      type: "moderation_action",
    });

    return res.status(200).json({
      success: true,
      message: "Listing restored to active.",
      listing,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to restore listing.",
    });
  }
};

// GET /api/admin/requests
const getAdminRequests = async (req, res) => {
  try {
    const { status = "all", page = 1, limit = 10 } = req.query;
    const filter = {};

    if (status && status !== "all") {
      if (!["pending", "accepted", "rejected", "cancelled", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid request status filter.",
        });
      }
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [requests, total] = await Promise.all([
      MaterialRequest.find(filter)
        .populate("listing", "title category unit")
        .populate("provider", "name email")
        .populate("seeker", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      MaterialRequest.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      requests,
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
      message: "Unable to load requests.",
    });
  }
};

// GET /api/admin/reports
const getAdminReports = async (req, res) => {
  try {
    const { status = "all", page = 1, limit = 10 } = req.query;
    const filter = {};

    if (status && status !== "all") {
      if (!["open", "reviewed", "resolved", "dismissed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid report status filter.",
        });
      }
      filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [reports, total] = await Promise.all([
      Report.find(filter)
        .populate("reporter", "name email")
        .populate("targetListing", "title status")
        .populate("targetUser", "name email status")
        .populate("reviewedBy", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Report.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reports,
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
      message: "Unable to load reports.",
    });
  }
};

// PATCH /api/admin/reports/:id
const reviewAdminReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes = "", action = "none" } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    if (!["reviewed", "resolved", "dismissed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be 'reviewed', 'resolved', or 'dismissed'.",
      });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    if (action === "remove_listing" && report.targetListing) {
      await Listing.findByIdAndUpdate(report.targetListing, {
        status: "removed",
      });
    } else if (action === "suspend_user" && report.targetUser) {
      await User.findOneAndUpdate(
        { _id: report.targetUser, accountType: { $ne: "admin" } },
        { status: "suspended" }
      );
    }

    report.status = status;
    report.adminNotes = String(adminNotes).trim();
    report.reviewedBy = req.user._id;
    await report.save();

    const populated = await Report.findById(report._id)
      .populate("reporter", "name email")
      .populate("targetListing", "title status")
      .populate("targetUser", "name email status")
      .populate("reviewedBy", "name");

    return res.status(200).json({
      success: true,
      message: "Report updated successfully.",
      report: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to update report.",
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminListings,
  removeAdminListing,
  restoreAdminListing,
  getAdminRequests,
  getAdminReports,
  reviewAdminReport,
};
