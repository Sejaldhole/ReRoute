const request = require("supertest");
const app = require("../server");

describe("server API integration", () => {
  test("root route responds", async () => {
    const response = await request(app).get("/");
    expect(response.status).toBe(200);
  });

  test("unknown API route returns consistent 404", async () => {
    const response = await request(app).get("/api/not-a-route");
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("malformed JSON returns 400", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{");
    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("admin route rejects an unauthenticated caller", async () => {
    const response = await request(app).get("/api/admin/dashboard");
    expect(response.status).toBe(401);
  });
});
