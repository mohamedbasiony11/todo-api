import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

const dbname = "todoapp";

const state = {
  db: null,
};

// makes sure no two users can sign up with the same email
const ensureIndexes = async (db) => {
  try {
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
  } catch (err) {
    console.log(
      "warning: could not create the unique index on users.email:",
      err.message
    );
  }
};

const connect = async (cb) => {
  if (state.db) return cb();

  const url = process.env.MONGO_URI;
  if (!url) {
    return cb(new Error("MONGO_URI is not set in the .env file"));
  }

  try {
    // fail after 5 seconds instead of waiting 30 when mongodb is not running
    const client = new MongoClient(url, { serverSelectionTimeoutMS: 5000 });
    await client.connect();
    state.db = client.db(dbname);
    await ensureIndexes(state.db);
  } catch (err) {
    return cb(err);
  }

  cb();
};

const getprimarykeys = (id) => new ObjectId(id);

const getdb = () => {
  if (!state.db) {
    throw new Error("database is not connected", { cause: 500 });
  }
  return state.db;
};

export default { getdb, connect, getprimarykeys };