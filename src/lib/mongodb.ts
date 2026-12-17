import { type Db, MongoClient } from "mongodb";
import { getServerEnv } from "./env";

interface MongoGlobalCache {
  client?: MongoClient;
}

const globalForMongo = globalThis as unknown as {
  __pixelmartMongo?: MongoGlobalCache;
};

const cache: MongoGlobalCache = globalForMongo.__pixelmartMongo ?? {};
if (process.env.NODE_ENV !== "production") {
  globalForMongo.__pixelmartMongo = cache;
}

export function getMongoClient(): MongoClient {
  if (!cache.client) {
    const { MONGODB_URI } = getServerEnv();
    cache.client = new MongoClient(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
  }
  return cache.client;
}

export function getMongoDb(): Db {
  return getMongoClient().db();
}
