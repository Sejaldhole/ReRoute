const express = require("express");
const {
  getPublicListings,
  createListing,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getPublicListings);
router.post("/", createListing);
router.get("/mine", getMyListings);
router.get("/:id", getListingById);
router.put("/:id", updateListing);
router.delete("/:id", deleteListing);

module.exports = router;
