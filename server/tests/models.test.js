const Listing = require("../models/Listing");
const MaterialRequest = require("../models/MaterialRequest");
const Report = require("../models/Report");

describe("model quantity and report validation", () => {
  test("listing rejects negative quantity", async () => {
    const listing = new Listing({
      title: "Test Wood",
      description: "Test surplus wood material",
      category: "Wood",
      condition: "unused-surplus",
      quantity: -1,
      availableQuantity: 0,
      unit: "kg",
      price: 0,
      location: "Test location",
      provider: "507f1f77bcf86cd799439011",
    });

    await expect(listing.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({ quantity: expect.anything() }),
    });
  });

  test("listing rejects available quantity above total quantity", async () => {
    const listing = new Listing({
      title: "Test Wood",
      description: "Test surplus wood material",
      category: "Wood",
      condition: "unused-surplus",
      quantity: 100,
      availableQuantity: 101,
      unit: "kg",
      price: 0,
      location: "Test location",
      provider: "507f1f77bcf86cd799439011",
    });

    await expect(listing.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({ availableQuantity: expect.anything() }),
    });
  });

  test("material request rejects zero quantity", async () => {
    const materialRequest = new MaterialRequest({
      listing: "507f1f77bcf86cd799439011",
      provider: "507f1f77bcf86cd799439012",
      seeker: "507f1f77bcf86cd799439013",
      requestedQuantity: 0,
      unit: "kg",
      status: "pending",
    });

    await expect(materialRequest.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({ requestedQuantity: expect.anything() }),
    });
  });

  test("report rejects reason shorter than three characters", async () => {
    const report = new Report({
      reporter: "507f1f77bcf86cd799439011",
      targetType: "listing",
      targetListing: "507f1f77bcf86cd799439012",
      reason: "No",
    });

    await expect(report.validate()).rejects.toMatchObject({
      errors: expect.objectContaining({ reason: expect.anything() }),
    });
  });
});
