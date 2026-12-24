const express = require("express");
const { protect, requireAdmin } = require("../middleware/authMiddleware");
const {
  getAdminDashboard,
  getAdminUsers,
  updateUserStatus,
  getAdminListings,
  removeAdminListing,
  restoreAdminListing,
  getAdminRequests,
  getAdminReports,
  reviewAdminReport,
} = require("../controllers/adminController");

const router = express.Router();

// Enforce authentication and admin role on every admin route
router.use(protect, requireAdmin);

router.get("/overview", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin access verified.",
    admin: req.user.toSafeObject(),
  });
});

router.get("/dashboard", getAdminDashboard);
router.get("/users", getAdminUsers);
router.patch("/users/:id/status", updateUserStatus);
router.get("/listings", getAdminListings);
router.patch("/listings/:id/remove", removeAdminListing);
router.patch("/listings/:id/restore", restoreAdminListing);
router.get("/requests", getAdminRequests);
router.get("/reports", getAdminReports);
router.patch("/reports/:id", reviewAdminReport);

module.exports = router;
