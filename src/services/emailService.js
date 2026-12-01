const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"Fintech Dashboard" <${process.env.EMAIL_USER || process.env.EMAIL_FROM || "no-reply@fintech.com"}>`,
    to,
    subject,
    text: text || "",
    html: html || `<p>${text}</p>`,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(
    `Email successfully delivered to ${to} (Message ID: ${info.messageId})`,
  );
  return info;
};

module.exports = { sendEmail };
