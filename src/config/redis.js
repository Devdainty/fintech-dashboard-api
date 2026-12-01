const IORedis = require("ioredis");
const dotenv = require("dotenv");

dotenv.config();

const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const redisConnection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

redisConnection.on("connect", () => {
  console.log("Connected to Redis server successfully.");
});

redisConnection.on("error", (err) => {
  console.error("Redis connection error:", err.message);
});

module.exports = redisConnection;
