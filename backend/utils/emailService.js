const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: Number(process.env.EMAIL_PORT) === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
};

const sendEmail = async ({ to, subject, html }) => {
  const activeTransporter = getTransporter();

  if (!activeTransporter) {
    console.warn('Email not sent: EMAIL_HOST/EMAIL_USER/EMAIL_PASS not configured.');
    return { sent: false };
  }

  try {
    await activeTransporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error('Failed to send email:', error.message);
    return { sent: false, error: error.message };
  }
};

const sendTaskCreatedEmail = async (user, task) => {
  return sendEmail({
    to: user.email,
    subject: `Task created: ${task.title}`,
    html: `
      <p>Hi ${user.name},</p>
      <p>Your task <strong>${task.title}</strong> has been created.</p>
      <ul>
        <li>Status: ${task.status}</li>
        <li>Priority: ${task.priority}</li>
        ${task.dueDate ? `<li>Due: ${new Date(task.dueDate).toDateString()}</li>` : ''}
        ${task.location ? `<li>Location: ${task.location}</li>` : ''}
      </ul>
    `,
  });
};

const sendTaskCompletedEmail = async (user, task) => {
  return sendEmail({
    to: user.email,
    subject: `Task completed: ${task.title}`,
    html: `
      <p>Hi ${user.name},</p>
      <p>Nice work — <strong>${task.title}</strong> is marked as done.</p>
    `,
  });
};

module.exports = { sendEmail, sendTaskCreatedEmail, sendTaskCompletedEmail };
