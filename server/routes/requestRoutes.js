const express = require("express");
const {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  getRequestById,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
} = require("../controllers/requestController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createRequest);
router.get("/sent", getSentRequests);
router.get("/received", getReceivedRequests);
router.get("/:id", getRequestById);
router.patch("/:id/accept", acceptRequest);
router.patch("/:id/reject", rejectRequest);
router.patch("/:id/cancel", cancelRequest);
router.patch("/:id/complete", completeRequest);

module.exports = router;
