jest.mock("../models/User", () => ({
  findById: jest.fn(),
}));

const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

describe("authentication middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
    jest.clearAllMocks();
  });

  test("rejects missing Bearer token", async () => {
    const req = { headers: {} };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await protect(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(401);
  });

  test("loads the user associated with a valid token", async () => {
    const user = { _id: "507f1f77bcf86cd799439011", status: "active" };
    User.findById.mockResolvedValue(user);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    await protect(req, res, next);

    expect(req.user).toBe(user);
    expect(next).toHaveBeenCalled();
  });

  test("rejects suspended users", async () => {
    const user = { _id: "507f1f77bcf86cd799439011", status: "suspended" };
    User.findById.mockResolvedValue(user);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    await protect(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(403);
  });

  test("rejects normal users in requireAdmin", () => {
    const req = { user: { accountType: "user" } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    const next = jest.fn();

    requireAdmin(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
