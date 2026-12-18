import { expect } from "chai";
import request from "supertest";
import { createApp } from "../src/app";
import { connectTestDB, clearTestDB, disconnectTestDB } from "./setup";

interface NoteItem {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
}

interface NotesListResponse {
  success: boolean;
  count: number;
  notes: NoteItem[];
}

const app = createApp();

describe("Notes API Endpoints", () => {
  let user1Token: string;
  let user2Token: string;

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

  describe("POST /api/notes", () => {
    it("should create a new note for authenticated user", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should reject note creation without title", async () => {
      try {
        const res = await request(app)
          .post("/api/notes")
          .set("Authorization", `Bearer ${user1Token}`)
          .send({
            title: "",
            content: "No title content"
          });

        expect(res.status).to.equal(400);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });
  });

  describe("GET /api/notes", () => {
    beforeEach(async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should only return notes belonging to the authenticated user", async () => {
      try {
        const res = await request(app)
          .get("/api/notes")
          .set("Authorization", `Bearer ${user1Token}`);

        const body = res.body as NotesListResponse;
        expect(res.status).to.equal(200);
        expect(body.success).to.be.true;
        expect(body.notes).to.have.lengthOf(2);
        const titles = body.notes.map((n) => n.title);
        expect(titles).to.include("Meeting Notes");
        expect(titles).to.not.include("User 2 Secret Note");
      } catch (err) {
        throw err;
      }
    });

    it("should filter notes by search query", async () => {
      try {
        const res = await request(app)
          .get("/api/notes?search=Coffee")
          .set("Authorization", `Bearer ${user1Token}`);

        expect(res.status).to.equal(200);
        expect(res.body.notes).to.have.lengthOf(1);
        expect(res.body.notes[0].title).to.equal("Shopping List");
      } catch (err) {
        throw err;
      }
    });

    it("should filter notes by tag", async () => {
      try {
        const res = await request(app)
          .get("/api/notes?tag=meeting")
          .set("Authorization", `Bearer ${user1Token}`);

        expect(res.status).to.equal(200);
        expect(res.body.notes).to.have.lengthOf(1);
        expect(res.body.notes[0].title).to.equal("Meeting Notes");
      } catch (err) {
        throw err;
      }
    });
  });

  describe("PUT /api/notes/:id and DELETE /api/notes/:id", () => {
    let noteId: string;

    beforeEach(async () => {
      try {
        const res = await request(app)
          .post("/api/notes")
          .set("Authorization", `Bearer ${user1Token}`)
          .send({ title: "Editable Note", content: "Original content" });
        noteId = res.body.note._id;
      } catch (err) {
        throw err;
      }
    });

    it("should update a note successfully", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });

    it("should prevent User 2 from updating User 1's note", async () => {
      try {
        const res = await request(app)
          .put(`/api/notes/${noteId}`)
          .set("Authorization", `Bearer ${user2Token}`)
          .send({
            title: "Hacked Title"
          });

        expect(res.status).to.equal(404);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });

    it("should prevent User 2 from deleting User 1's note", async () => {
      try {
        const res = await request(app)
          .delete(`/api/notes/${noteId}`)
          .set("Authorization", `Bearer ${user2Token}`);

        expect(res.status).to.equal(404);
        expect(res.body.success).to.be.false;
      } catch (err) {
        throw err;
      }
    });

    it("should delete note successfully by owner", async () => {
      try {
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
      } catch (err) {
        throw err;
      }
    });
  });
});
