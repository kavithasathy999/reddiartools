const express = require("express");
const nodemailer = require("nodemailer");
const db = require("../config/db");

const router = express.Router();

const countryRules = {
  "+91": { label: "India", regex: /^[6-9]\d{9}$/ },
  "+94": { label: "Sri Lanka", regex: /^[1-9]\d{8}$/ },
  "+65": { label: "Singapore", regex: /^[689]\d{7}$/ },
  "+60": { label: "Malaysia", regex: /^1\d{8,9}$/ },
};

const requiredFields = [
  "fullName",
  "designation",
  "email",
  "mobile",
  "companyName",
  "subject",
  "message",
  "countryCode",
];

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const getTransporter = () => {
  const port = Number(process.env.SMTP_PORT || 587);

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const isSamplePassword = (password = "") =>
  [
    "your_gmail_app_password",
    "sample_gmail_app_password",
    "sample_admin_app_password",
    "your_app_password_here",
  ].includes(password.trim());

const saveMessage = async (formData, status = "pending", mailError = null) => {
  const [result] = await db.promise().query(
    `INSERT INTO contact_messages
      (full_name, designation, email, country_code, mobile, company_name, subject, message, mail_status, mail_error)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      formData.fullName,
      formData.designation,
      formData.email,
      formData.countryCode,
      formData.mobile,
      formData.companyName,
      formData.subject,
      formData.message,
      status,
      mailError,
    ]
  );

  return result.insertId;
};

const updateMessageStatus = async (id, status, mailError = null) => {
  if (!id) return;

  await db
    .promise()
    .query(
      "UPDATE contact_messages SET mail_status = ?, mail_error = ? WHERE id = ?",
      [status, mailError, id]
    );
};

router.post("/", async (req, res) => {
  const formData = req.body || {};
  const errors = {};

  requiredFields.forEach((field) => {
    if (!String(formData[field] || "").trim()) {
      errors[field] = "This field is required";
    }
  });

  if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
    errors.email = "Please enter a valid email";
  }

  const selectedCountry = countryRules[formData.countryCode];
  if (!selectedCountry) {
    errors.countryCode = "Please select a valid country code";
  } else if (formData.mobile && !selectedCountry.regex.test(formData.mobile)) {
    errors.mobile = `Enter a valid ${selectedCountry.label} mobile number`;
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ success: false, errors });
  }

  const adminMail = process.env.ADMIN_MAIL || process.env.ADMIN_EMAIL;
  const smtpReady =
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS &&
    !isSamplePassword(process.env.SMTP_PASS);

  if (!adminMail || !smtpReady) {
    return res.status(500).json({
      success: false,
      message: isSamplePassword(process.env.SMTP_PASS)
        ? "Please replace SMTP_PASS with your Gmail app password in backend .env."
        : "SMTP mail is not configured. Please check backend .env.",
    });
  }

  const formattedMobile = `${formData.countryCode} ${formData.mobile}`;
  const subject = "Customer Inquiry";
  const text = [
    `Name: ${formData.fullName}`,
    `Designation: ${formData.designation}`,
    `Email: ${formData.email}`,
    `Mobile: ${formattedMobile}`,
    `Company: ${formData.companyName}`,
    `Subject: ${formData.subject}`,
    "",
    formData.message,
  ].join("\n");

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; padding: 12px; margin: 0 auto;">
    
    <table cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; width: 100%;">
      <tr>
        <td style="padding: 4px;">
          
          <table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: separate; border-spacing: 0; width: 100%; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0; overflow: hidden;">
            
            <tr>
              <td colspan="2" style="background: linear-gradient(135deg, #e31e25 0%, #0060aa 100%); padding: 24px 20px; text-align: left;">
                <p style="margin: 0; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #ffffff;">Notification</p>
                <h2 style="margin: 4px 0 0 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: -0.5px;">New Customer Enquiry</h2>
              </td>
            </tr>

            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; width: 30%; border-bottom: 1px solid #f1f5f9; background-color: #ffffff;">Name</td>
              <td style="padding: 16px; font-size: 15px; color: #0f172a; font-weight: 500; border-bottom: 1px solid #f1f5f9; background-color: #ffffff; word-break: break-word;">${escapeHtml(formData.fullName)}</td>
            </tr>
            
            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; background-color: #f8fafc;">Designation</td>
              <td style="padding: 16px; font-size: 15px; color: #0f172a; border-bottom: 1px solid #f1f5f9; background-color: #f8fafc; word-break: break-word;">${escapeHtml(formData.designation)}</td>
            </tr>
            
            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; background-color: #ffffff;">Email</td>
              <td style="padding: 16px; font-size: 15px; border-bottom: 1px solid #f1f5f9; background-color: #ffffff; word-break: break-all;">
                <a href="mailto:${escapeHtml(formData.email)}" style="color: #2563eb; text-decoration: none; font-weight: 600;">${escapeHtml(formData.email)}</a>
              </td>
            </tr>
            
            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; background-color: #f8fafc;">Mobile</td>
              <td style="padding: 16px; font-size: 15px; color: #0f172a; border-bottom: 1px solid #f1f5f9; background-color: #f8fafc; word-break: break-word;">${escapeHtml(formattedMobile)}</td>
            </tr>
            
            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #f1f5f9; background-color: #ffffff;">Company</td>
              <td style="padding: 16px; font-size: 15px; color: #0f172a; font-weight: 500; border-bottom: 1px solid #f1f5f9; background-color: #ffffff; word-break: break-word;">${escapeHtml(formData.companyName)}</td>
            </tr>
            
            <tr>
              <td style="padding: 16px; font-size: 12px; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #e2e8f0; background-color: #f8fafc;">Subject</td>
              <td style="padding: 16px; font-size: 15px; color: #0f172a; font-weight: 600; border-bottom: 2px solid #e2e8f0; background-color: #f8fafc; word-break: break-word;">${escapeHtml(formData.subject)}</td>
            </tr>

            <tr>
              <td colspan="2" style="padding: 20px; background-color: #ffffff;">
                <div style="margin-bottom: 8px; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.5px;">
                  Message Content
                </div>
                <div style="font-size: 14px; line-height: 1.6; color: #334155; padding: 14px; background-color: #f1f5f9; border-radius: 8px; border-left: 4px solid #0060aa; white-space: pre-line; word-break: break-word;">
                  ${escapeHtml(formData.message)}
                </div>
              </td>
            </tr>
            
          </table>
          
        </td>
      </tr>
    </table>

  </div>
`;

  let messageId = null;

  try {
    try {
      messageId = await saveMessage(formData);
    } catch (dbError) {
      console.error("Contact message DB save failed:", dbError);
    }

    const transporter = getTransporter();

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: adminMail,
      replyTo: formData.email,
      subject,
      text,
      html,
    });

    try {
      await updateMessageStatus(messageId, "sent");
    } catch (dbError) {
      console.error("Contact message status update failed:", dbError);
    }

    return res.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (error) {
    console.error("Contact mail failed:", error);
    try {
      if (!messageId) {
        messageId = await saveMessage(formData, "failed", error.message);
      } else {
        await updateMessageStatus(messageId, "failed", error.message);
      }
    } catch (dbError) {
      console.error("Contact message failed status save failed:", dbError);
    }

    return res.status(500).json({
      success: false,
      message: "Unable to send message. Please check SMTP credentials.",
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.promise().query(
      "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Fetch contact messages error:", error);
    res.status(500).json({ success: false, message: "Error fetching messages" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await db.promise().query("DELETE FROM contact_messages WHERE id = ?", [id]);
    res.json({ success: true, message: "Message deleted successfully" });
  } catch (error) {
    console.error("Delete contact message error:", error);
    res.status(500).json({ success: false, message: "Error deleting message" });
  }
});

module.exports = router;
