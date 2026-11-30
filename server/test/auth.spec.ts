import { expect } from "chai";
import request from "supertest";
import { createApp } from "../src/app";
import { connectTestDB, clearTestDB, disconnectTestDB } from "./setup";

const app = createApp();

describe("Auth API Endpoints", () => {
  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await disconnectTestDB();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Test User",
          email: "test@example.com",
          password: "password123"
        });

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body).to.have.property("token");
      expect(res.body.user).to.have.property("email", "test@example.com");
      expect(res.body.user).to.not.have.property("password");
    });

    it("should fail when email is already registered", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({
          name: "User One",
          email: "duplicate@example.com",
          password: "password123"
        });

      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "User Two",
          email: "duplicate@example.com",
          password: "anotherpassword"
        });

      expect(res.status).to.equal(409);
      expect(res.body.success).to.be.false;
      expect(res.body.message).to.include("already exists");
    });

    it("should fail when validation rules are violated", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "",
          email: "notanemail",
          password: "123"
        });

      expect(res.status).to.equal(400);
      expect(res.body.success).to.be.false;
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Login User",
          email: "login@example.com",
          password: "password123"
        });
    });

    it("should log in successfully with valid credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "login@example.com",
          password: "password123"
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body).to.have.property("token");
      expect(res.body.user.email).to.equal("login@example.com");
    });

    it("should fail with incorrect password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "login@example.com",
          password: "wrongpassword"
        });

      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });

    it("should fail with non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({
          email: "ghost@example.com",
          password: "password123"
        });

      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });
  });

  describe("GET /api/auth/me", () => {
    let token: string;

    beforeEach(async () => {
      const reg = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Profile User",
          email: "profile@example.com",
          password: "password123"
        });
      token = reg.body.token;
    });

    it("should return the profile of the authenticated user", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.user.email).to.equal("profile@example.com");
      expect(res.body.user.name).to.equal("Profile User");
    });

    it("should reject request without token", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).to.equal(401);
      expect(res.body.success).to.be.false;
    });
  });
});
