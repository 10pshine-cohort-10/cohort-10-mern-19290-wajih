import { expect } from "chai";
import request from "supertest";
import { createApp } from "../src/app";
import { connectTestDB, clearTestDB, disconnectTestDB } from "./setup";

const app = createApp();

describe("Notes API Endpoints", () => {
  let user1Token: string;
  let user2Token: string;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();

    // Register User 1
    const res1 = await request(app)
      .post("/api/auth/register")
      .send({
        name: "User One",
        email: "user1@example.com",
        password: "password123"
      });
    user1Token = res1.body.token;

    // Register User 2
    const res2 = await request(app)
      .post("/api/auth/register")
      .send({
        name: "User Two",
        email: "user2@example.com",
        password: "password123"
      });
    user2Token = res2.body.token;
  });

  after(async () => {
    await disconnectTestDB();
  });

  describe("POST /api/notes", () => {
    it("should create a new note for authenticated user", async () => {
      const res = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`)
        .send({
          title: "My First Note",
          content: "<p>This is a rich text note.</p>",
          tags: ["work", "important"],
          isPinned: true
        });

      expect(res.status).to.equal(201);
      expect(res.body.success).to.be.true;
      expect(res.body.note).to.have.property("title", "My First Note");
      expect(res.body.note).to.have.property("content", "<p>This is a rich text note.</p>");
      expect(res.body.note.tags).to.include("work");
      expect(res.body.note.isPinned).to.be.true;
    });

    it("should reject note creation without title", async () => {
      const res = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`)
        .send({
          title: "",
          content: "No title content"
        });

      expect(res.status).to.equal(400);
      expect(res.body.success).to.be.false;
    });
  });

  describe("GET /api/notes", () => {
    beforeEach(async () => {
      // User 1 creates 2 notes
      await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`)
        .send({ title: "Meeting Notes", content: "Discuss Q4 objectives", tags: ["meeting"] });

      await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`)
        .send({ title: "Shopping List", content: "Milk, Bread, Coffee", tags: ["personal"] });

      // User 2 creates 1 note
      await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user2Token}`)
        .send({ title: "User 2 Secret Note", content: "Should not be visible to User 1" });
    });

    it("should only return notes belonging to the authenticated user", async () => {
      const res = await request(app)
        .get("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.notes).to.have.lengthOf(2);
      const titles = res.body.notes.map((n: any) => n.title);
      expect(titles).to.include("Meeting Notes");
      expect(titles).to.not.include("User 2 Secret Note");
    });

    it("should filter notes by search query", async () => {
      const res = await request(app)
        .get("/api/notes?search=Coffee")
        .set("Authorization", `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.notes).to.have.lengthOf(1);
      expect(res.body.notes[0].title).to.equal("Shopping List");
    });

    it("should filter notes by tag", async () => {
      const res = await request(app)
        .get("/api/notes?tag=meeting")
        .set("Authorization", `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.notes).to.have.lengthOf(1);
      expect(res.body.notes[0].title).to.equal("Meeting Notes");
    });
  });

  describe("PUT /api/notes/:id and DELETE /api/notes/:id", () => {
    let noteId: string;

    beforeEach(async () => {
      const res = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${user1Token}`)
        .send({ title: "Editable Note", content: "Original content" });
      noteId = res.body.note._id;
    });

    it("should update a note successfully", async () => {
      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${user1Token}`)
        .send({
          title: "Updated Note Title",
          content: "Updated body content"
        });

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;
      expect(res.body.note.title).to.equal("Updated Note Title");
      expect(res.body.note.content).to.equal("Updated body content");
    });

    it("should prevent User 2 from updating User 1's note", async () => {
      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${user2Token}`)
        .send({
          title: "Hacked Title"
        });

      expect(res.status).to.equal(404);
      expect(res.body.success).to.be.false;
    });

    it("should prevent User 2 from deleting User 1's note", async () => {
      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${user2Token}`);

      expect(res.status).to.equal(404);
      expect(res.body.success).to.be.false;
    });

    it("should delete note successfully by owner", async () => {
      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${user1Token}`);

      expect(res.status).to.equal(200);
      expect(res.body.success).to.be.true;

      // Verify note is gone
      const check = await request(app)
        .get(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${user1Token}`);
      expect(check.status).to.equal(404);
    });
  });
});
