import "dotenv/config";
import { MongoClient } from "mongodb";
import { readFile } from "node:fs/promises";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing. Copy .env.example to .env and configure it.");
}

const resources = JSON.parse(
  await readFile(new URL("../data/resources.seed.json", import.meta.url), "utf8")
);
const client = new MongoClient(uri);

try {
  await client.connect();
  const database = client.db(process.env.MONGODB_DATABASE || "healthcare_fiu");
  const collection = database.collection("resources");

  for (const resource of resources) {
    await collection.updateOne(
      { id: resource.id },
      { $setOnInsert: resource },
      { upsert: true }
    );
  }

  console.log(`Seeded ${resources.length} resource records that were not already present.`);
} finally {
  await client.close();
}
