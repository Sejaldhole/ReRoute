const mongoose = require("mongoose");
const Listing = require("../models/Listing");
const MaterialRequest = require("../models/MaterialRequest");
const { createNotification } = require("./notificationController");

const populateRequest = (query) =>
  query
    .populate("listing", "title category unit price location availableQuantity quantity status imageUrls")
    .populate("provider", "name email phone organizationName")
    .populate("seeker", "name email phone organizationName");

/**
 * Runs an async operation inside a MongoDB transaction, retrying transient write conflicts.
 */
async function withTransaction(work, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    const session = await mongoose.startSession();
    try {
      session.startTransaction();
      const result = await work(session);
      await session.commitTransaction();
      return { result, usedTransaction: true };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      const isTransient =
        error.code === 112 ||
        (typeof error.hasErrorLabel === "function" &&
          error.hasErrorLabel("TransientTransactionError"));
      if (isTransient && attempt < maxRetries) {
        continue;
      }
      if (isTransient) {
        const conflictErr = new Error(
          "Concurrent update conflict. Please try again."
        );
        conflictErr.statusCode = 409;
        throw conflictErr;
      }
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

// POST /api/requests
const createRequest = async (req, res) => {
  try {
    const { listingId, requestedQuantity, message = "" } = req.body || {};

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({
        success: false,
        message: "Valid listingId is required.",
      });
    }

    const qty = Number(requestedQuantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity must be a positive number.",
      });
    }

    const listing = await Listing.findById(listingId);
    if (!listing || listing.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active listing not found.",
      });
    }

    if (listing.provider.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot request materials from your own listing.",
      });
    }

    if (listing.availableQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "This listing currently has no available quantity.",
      });
    }

    if (qty > listing.availableQuantity) {
      return res.status(400).json({
        success: false,
        message: `Requested quantity (${qty} ${listing.unit}) exceeds available quantity (${listing.availableQuantity} ${listing.unit}).`,
      });
    }

    const duplicate = await MaterialRequest.findOne({
      listing: listing._id,
      seeker: req.user._id,
      status: { $in: ["pending", "accepted"] },
    }).select("_id status");

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: `You already have an active ${duplicate.status} request for this listing.`,
      });
    }

    // Pending requests do NOT reduce listing.availableQuantity
    const created = await MaterialRequest.create({
      listing: listing._id,
      provider: listing.provider,
      seeker: req.user._id,
      requestedQuantity: qty,
      unit: listing.unit,
      message: typeof message === "string" ? message.trim() : "",
      status: "pending",
    });

    const populated = await populateRequest(
      MaterialRequest.findById(created._id)
    );

    await createNotification({
      recipient: listing.provider,
      title: "New Material Request",
      message: `${req.user.name} requested ${qty} ${listing.unit} of ${listing.title}.`,
      type: "request_received",
      relatedRequest: created._id,
    });

    return res.status(201).json({
      success: true,
      message: "Material request submitted successfully.",
      request: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You already have an active request for this listing.",
      });
    }
    if (error.name === "ValidationError") {
      const firstMessage = Object.values(error.errors)[0]?.message;
      return res.status(400).json({
        success: false,
        message: firstMessage || "Invalid request data.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Unable to submit material request.",
    });
  }
};

// GET /api/requests/sent
const getSentRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { seeker: req.user._id };
    if (status && status !== "all") {
      if (!["pending", "accepted", "rejected", "cancelled", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid request status filter.",
        });
      }
      filter.status = status;
    }

    const requests = await populateRequest(
      MaterialRequest.find(filter).sort({ createdAt: -1 })
    );

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load your sent requests.",
    });
  }
};

// GET /api/requests/received
const getReceivedRequests = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { provider: req.user._id };
    if (status && status !== "all") {
      if (!["pending", "accepted", "rejected", "cancelled", "completed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid request status filter.",
        });
      }
      filter.status = status;
    }

    const requests = await populateRequest(
      MaterialRequest.find(filter).sort({ createdAt: -1 })
    );

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to load incoming requests.",
    });
  }
};

// GET /api/requests/:id
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const request = await populateRequest(MaterialRequest.findById(id));
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found.",
      });
    }

    const userId = req.user._id.toString();
    const isParticipant =
      request.provider._id.toString() === userId ||
      request.seeker._id.toString() === userId ||
      req.user.accountType === "admin";

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You are not authorized to view this request.",
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to fetch request.",
    });
  }
};

// PATCH /api/requests/:id/accept
const acceptRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const { result } = await withTransaction(async (session) => {
      const existing = await MaterialRequest.findById(id).session(session);
      if (!existing) {
        const err = new Error("Request not found.");
        err.statusCode = 404;
        throw err;
      }

      if (existing.provider.toString() !== req.user._id.toString()) {
        const err = new Error("Forbidden. Only the listing provider can accept requests.");
        err.statusCode = 403;
        throw err;
      }

      if (existing.status !== "pending") {
        const err = new Error(
          `Cannot accept a request with status '${existing.status}'.`
        );
        err.statusCode = 409;
        throw err;
      }

      // Atomic conditional stock decrement prevents overselling on concurrent acceptances
      const updatedListing = await Listing.findOneAndUpdate(
        {
          _id: existing.listing,
          status: "active",
          availableQuantity: { $gte: existing.requestedQuantity },
        },
        {
          $inc: { availableQuantity: -existing.requestedQuantity },
        },
        {
          returnDocument: "after",
          session,
        }
      );

      if (!updatedListing) {
        const err = new Error(
          "Insufficient available quantity or listing is no longer active."
        );
        err.statusCode = 409;
        throw err;
      }

      // Atomic status transition ensures a pending request cannot be accepted twice
      const updatedRequest = await MaterialRequest.findOneAndUpdate(
        {
          _id: existing._id,
          provider: req.user._id,
          status: "pending",
        },
        {
          $set: { status: "accepted" },
        },
        {
          returnDocument: "after",
          session,
        }
      );

      if (!updatedRequest) {
        const err = new Error("Request was already processed.");
        err.statusCode = 409;
        throw err;
      }

      return { updatedRequest, updatedListing };
    });

    const populated = await populateRequest(
      MaterialRequest.findById(result.updatedRequest._id)
    );

    await createNotification({
      recipient: populated.seeker._id,
      title: "Request Accepted",
      message: `Your request for ${populated.requestedQuantity} ${populated.unit} of ${populated.listing?.title || "material"} was accepted.`,
      type: "request_accepted",
      relatedRequest: populated._id,
    });

    return res.status(200).json({
      success: true,
      message: "Request accepted and available quantity updated.",
      request: populated,
      availableQuantity: result.updatedListing.availableQuantity,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to accept request.",
    });
  }
};

// PATCH /api/requests/:id/reject
const rejectRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const existing = await MaterialRequest.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Request not found.",
      });
    }

    if (existing.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: `Cannot reject a request with status '${existing.status}'.`,
      });
    }

    if (existing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Only the listing provider can reject requests.",
      });
    }

    const rejected = await MaterialRequest.findOneAndUpdate(
      { _id: id, provider: req.user._id, status: "pending" },
      { $set: { status: "rejected" } },
      { returnDocument: "after" }
    );

    if (!rejected) {
      return res.status(409).json({
        success: false,
        message: "Request was already processed.",
      });
    }

    const populated = await populateRequest(
      MaterialRequest.findById(existing._id)
    );

    await createNotification({
      recipient: populated.seeker._id,
      title: "Request Rejected",
      message: `Your request for ${populated.requestedQuantity} ${populated.unit} of ${populated.listing?.title || "material"} was declined.`,
      type: "request_rejected",
      relatedRequest: populated._id,
    });

    return res.status(200).json({
      success: true,
      message: "Request rejected.",
      request: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to reject request.",
    });
  }
};

// PATCH /api/requests/:id/cancel
const cancelRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const { result } = await withTransaction(async (session) => {
      const existing = await MaterialRequest.findById(id).session(session);
      if (!existing) {
        const err = new Error("Request not found.");
        err.statusCode = 404;
        throw err;
      }

      if (existing.seeker.toString() !== req.user._id.toString()) {
        const err = new Error("Forbidden. Only the seeker can cancel this request.");
        err.statusCode = 403;
        throw err;
      }

      if (existing.status !== "pending" && existing.status !== "accepted") {
        const err = new Error(
          `Cannot cancel a request with status '${existing.status}'.`
        );
        err.statusCode = 409;
        throw err;
      }

      const previousStatus = existing.status;

      const updatedRequest = await MaterialRequest.findOneAndUpdate(
        {
          _id: existing._id,
          seeker: req.user._id,
          status: previousStatus,
        },
        {
          $set: { status: "cancelled" },
        },
        {
          returnDocument: "after",
          session,
        }
      );

      if (!updatedRequest) {
        const err = new Error("Request was already updated.");
        err.statusCode = 409;
        throw err;
      }

      // If already accepted, safely restore stock inside the same transaction
      if (previousStatus === "accepted") {
        const listing = await Listing.findById(existing.listing).session(session);
        if (!listing) {
          const err = new Error("Listing no longer exists.");
          err.statusCode = 409;
          throw err;
        }
        listing.availableQuantity = Math.min(
          listing.quantity,
          listing.availableQuantity + existing.requestedQuantity
        );
        await listing.save({ session });
      }

      return { updatedRequest };
    });

    const populated = await populateRequest(
      MaterialRequest.findById(result.updatedRequest._id)
    );

    await createNotification({
      recipient: populated.provider._id,
      title: "Request Cancelled",
      message: `${populated.seeker?.name || "A seeker"} cancelled their request for ${populated.listing?.title || "your listing"}.`,
      type: "request_cancelled",
      relatedRequest: populated._id,
    });

    return res.status(200).json({
      success: true,
      message: "Request cancelled.",
      request: populated,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    return res.status(status).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to cancel request.",
    });
  }
};

// PATCH /api/requests/:id/complete
const completeRequest = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request ID.",
      });
    }

    const existing = await MaterialRequest.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Request not found.",
      });
    }

    if (existing.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. Only the listing provider can mark an exchange completed.",
      });
    }

    if (existing.status !== "accepted") {
      return res.status(409).json({
        success: false,
        message:
          existing.status === "completed"
            ? "This exchange has already been marked as completed."
            : `Only accepted requests can be completed (current status: '${existing.status}').`,
      });
    }

    const completed = await MaterialRequest.findOneAndUpdate(
      { _id: id, provider: req.user._id, status: "accepted" },
      { $set: { status: "completed" } },
      { returnDocument: "after" }
    );

    if (!completed) {
      return res.status(409).json({
        success: false,
        message: "Request was already updated.",
      });
    }

    const populated = await populateRequest(
      MaterialRequest.findById(existing._id)
    );

    await createNotification({
      recipient: populated.seeker._id,
      title: "Exchange Completed",
      message: `Your exchange for ${populated.requestedQuantity} ${populated.unit} of ${populated.listing?.title || "material"} has been marked completed.`,
      type: "exchange_completed",
      relatedRequest: populated._id,
    });

    return res.status(200).json({
      success: true,
      message: "Exchange marked as completed.",
      request: populated,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Unable to complete exchange.",
    });
  }
};

module.exports = {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  getRequestById,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
};
