const dotenv = require("dotenv");
dotenv.config();

const { Worker } = require("bullmq");
const redisConnection = require("../src/config/redis");
const { sendEmail } = require("../src/services/emailService");

console.log("Initializing Fintech Email Worker...");

const emailWorker = new Worker(
  "email-queue",
  async (job) => {
    console.log(
      `[Worker] Started processing job #${job.id} (Name: ${job.name})`,
    );

    if (job.name !== "send-notification-email") {
      throw new Error(`Unsupported job type: ${job.name}`);
    }

    const { to, subject, content } = job.data;

    await sendEmail({
      to,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; background: #f8fafc; border-radius: 8px;">
          <h2 style="color: #2563eb;">Fintech Dashboard Notification</h2>
          <p style="font-size: 15px; line-height: 1.6;">${content}</p>
          <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 12px; color: #64748b;">This is an automated transaction receipt.</p>
        </div>
      `,
    });

    return { delivered: true, recipient: to, timestamp: new Date() };
  },
  {
    connection: redisConnection,
    concurrency: 5,
  },
);

emailWorker.on("completed", (job, result) => {
  console.log(
    `[Worker ✅] Job #${job.id} completed successfully for ${result.recipient}`,
  );
});

emailWorker.on("failed", (job, err) => {
  console.error(
    `[Worker ❌] Job #${job?.id} failed with error: ${err.message} (Attempt ${job?.attemptsMade} of 3)`,
  );
});

emailWorker.on("error", (err) => {
  console.error("[Worker Fatal Error]:", err.message);
});

const gracefulShutdown = async (signal) => {
  console.log(`[Worker] Received ${signal}. Closing active jobs gracefully...`);
  try {
    await emailWorker.close();
    await redisConnection.quit();
    console.log("[Worker] Worker closed cleanly.");
    process.exit(0);
  } catch (err) {
    console.error("[Worker Shutdown Error]:", err.message);
    process.exit(1);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
