import mongoose from "mongoose";

process.env.JWT_SECRET =
  process.env.JWT_SECRET || "super_secure_test_jwt_secret_key_at_least_32_chars_long";

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || "mongodb://127.0.0.1:27017/notes_app_test";

export const connectTestDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(TEST_MONGO_URI);
  }
};

export const clearTestDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0 && mongoose.connection.db) {
    const dbName = mongoose.connection.db.databaseName || "";
    if (!dbName.toLowerCase().includes("test")) {
      throw new Error(
        `Safety guard: Refusing to clear database '${dbName}' because it does not appear to be a test database.`
      );
    }
    const collections = await mongoose.connection.db.collections();
    for (const collection of collections) {
      await collection.deleteMany({});
    }
  }
};

export const disconnectTestDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
