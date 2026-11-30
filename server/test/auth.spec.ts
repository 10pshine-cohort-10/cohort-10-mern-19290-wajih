import { expect } from "chai";
import request from "supertest";
import { createApp } from "../src/app";
import { connectTestDB, clearTestDB, disconnectTestDB } from "./setup";

const app = createApp();

describe("Auth API Endpoints", () => {
  before(async () => {
    try {
      await connectTestDB();
    } catch (err) {
      throw err;
    }
  });

  beforeEach(async () => {
    try {
      await clearTestDB();
    } catch (err) {
      throw err;
    }
  });

  after(async () => {
    try {
      await disconnectTestDB();
    } catch (err) {
      throw err;
    }
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should fail when email is already registered", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should fail when validation rules are violated", async () => {
      try {
        const res = await request(app)
          .post("/api/auth/register")
          .send({
            name: "",
            email: "notanemail",
            password: "123"
          });

        expect(res.status).to.equal(400);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });
  });

  describe("POST /api/auth/login", () => {
    beforeEach(async () => {
      try {
        await request(app)
          .post("/api/auth/register")
          .send({
            name: "Login User",
            email: "login@example.com",
            password: "password123"
          });
      } catch (err) {
        throw err;
      }
    });

    it("should log in successfully with valid credentials", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should fail with incorrect password", async () => {
      try {
        const res = await request(app)
          .post("/api/auth/login")
          .send({
            email: "login@example.com",
            password: "wrongpassword"
          });

        expect(res.status).to.equal(401);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });

    it("should fail with non-existent email", async () => {
      try {
        const res = await request(app)
          .post("/api/auth/login")
          .send({
            email: "ghost@example.com",
            password: "password123"
          });

        expect(res.status).to.equal(401);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });
  });

  describe("GET /api/auth/me", () => {
    let token: string;

    beforeEach(async () => {
      try {
        const reg = await request(app)
          .post("/api/auth/register")
          .send({
            name: "Profile User",
            email: "profile@example.com",
            password: "password123"
          });
        token = reg.body.token;
      } catch (err) {
        throw err;
      }
    });

    it("should return the profile of the authenticated user", async () => {
      try {
        const res = await request(app)
          .get("/api/auth/me")
          .set("Authorization", `Bearer ${token}`);

        expect(res.status).to.equal(200);
        expect(res.body.success).to.be.true;
        expect(res.body.user.email).to.equal("profile@example.com");
        expect(res.body.user.name).to.equal("Profile User");
      } catch (err) {
        throw err;
      }
    });

    it("should reject request without token", async () => {
      try {
        const res = await request(app).get("/api/auth/me");
        expect(res.status).to.equal(401);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });
  });
});
