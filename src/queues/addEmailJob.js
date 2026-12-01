const emailQueue = require("./emailQueue");

const addEmailJob = async (to, subject, content) => {
  if (process.env.NODE_ENV === "test") {
    return { id: "test-job-id" };
  }

  try {
    const emailQueue = require("./emailQueue");
    const job = await emailQueue.add("send-notification-email", {
      to,
      subject,
      content,
      submittedAt: new Date().toISOString(),
    });
    console.log(`[Queue] Added email job #${job.id} for recipient: ${to}`);
    return job;
  } catch (error) {
    console.error(
      "[Queue Error] Failed to add email job to queue:",
      error.message,
    );
  }
};

module.exports = addEmailJob;
