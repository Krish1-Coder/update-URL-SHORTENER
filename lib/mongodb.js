// MongoDB connection.
// - If MONGODB_URI is set (e.g. MongoDB Atlas) it is used.
// - Otherwise a real local MongoDB is started automatically and its data is
//   saved in the ".data" folder, so links survive restarts.
import { MongoClient } from "mongodb";

async function connect() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    const fs = await import("fs");
    const path = await import("path");
    const { MongoMemoryServer } = await import("mongodb-memory-server");

    const dbPath = path.join(process.cwd(), ".data", "db");
    fs.mkdirSync(dbPath, { recursive: true });

    const server = await MongoMemoryServer.create({
      instance: { dbPath, storageEngine: "wiredTiger" },
    });
    uri = server.getUri();
    console.log("Local MongoDB started:", uri);
  }

  const client = new MongoClient(uri);
  await client.connect();
  await client
    .db("bitlinks")
    .collection("url")
    .createIndex({ shorturl: 1 }, { unique: true });
  return client;
}

// cache one connection for the whole server process
if (!global._mongoClientPromise) {
  global._mongoClientPromise = connect().catch((err) => {
    global._mongoClientPromise = undefined; // allow retry on next request
    throw err;
  });
}

const clientPromise = global._mongoClientPromise;
export default clientPromise;
