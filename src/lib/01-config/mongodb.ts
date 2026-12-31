import { type Db, MongoClient } from "mongodb";
import { getServerEnv } from "./env";

const DEFAULT_MONGODB_DB = "pixelmart";

function resolveFallbackDbName(uri: string): string | undefined {
  const withoutScheme = uri.replace(/^mongodb(?:\+srv)?:\/\//i, "");
  const slashIndex = withoutScheme.indexOf("/");
  if (slashIndex === -1) {
    return DEFAULT_MONGODB_DB;
  }
  const afterSlash = withoutScheme.slice(slashIndex + 1);
  const dbSegment = (afterSlash.split("?")[0] ?? "").trim();
  return dbSegment.length > 0 ? undefined : DEFAULT_MONGODB_DB;
}

interface MongoGlobalCache {
  client?: MongoClient;
}

const globalForMongo = globalThis as unknown as {
  __pixelmartMongo?: MongoGlobalCache;
};

const cache: MongoGlobalCache = globalForMongo.__pixelmartMongo ?? {};
globalForMongo.__pixelmartMongo = cache;

export function getMongoClient(): MongoClient {
  if (!cache.client) {
    const { MONGODB_URI } = getServerEnv();
    cache.client = new MongoClient(MONGODB_URI, {
      maxPoolSize: 5,
      minPoolSize: 0,
      maxIdleTimeMS: 20_000,
      connectTimeoutMS: 10_000,
      socketTimeoutMS: 20_000,
      serverSelectionTimeoutMS: 10_000,
    });
  }
  return cache.client;
}

export function getMongoDb(): Db {
  const { MONGODB_URI } = getServerEnv();
  const fallbackDbName = resolveFallbackDbName(MONGODB_URI);
  return fallbackDbName
    ? getMongoClient().db(fallbackDbName)
    : getMongoClient().db();
}
