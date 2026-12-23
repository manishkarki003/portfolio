import { Resend } from "resend";

const LIMITS = { name: 100, email: 254, project: 5000 };

// Same colours as css/styles.css
const COLORS = {
  tint: "#eef2fb",
  line: "#d8dfef",
  ink: "#101a33",
  text: "#4b5670",
  blue: "#1b3fd6",
};

const FONT = "font-family:Arial,Helvetica,sans-serif;";

/**
 * Escape visitor input before inserting it into HTML.
 */
function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const asText = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Clean and check the submitted fields. Returns { error } or the clean values.
 */
function readEnquiry(body) {
  // The name goes in the subject line, so line breaks and other control
  // characters become spaces
  const name = asText(body.name).replace(/[\p{Cc}\u2028\u2029]+/gu, " ").trim();
  const email = asText(body.email);
  const project = asText(body.project).replace(/\r\n?/g, "\n");

  if (!name || !email || !project) {
    return { error: "Please fill in your name, email and message." };
  }

  if (
    email.length > LIMITS.email ||
    !/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/.test(email)
  ) {
    return { error: "Please enter a valid email address." };
  }

  if (name.length > LIMITS.name) {
    return { error: `Please keep your name under ${LIMITS.name} characters.` };
  }

  if (project.length > LIMITS.project) {
    return { error: `Please keep your message under ${LIMITS.project} characters.` };
  }

  return { name, email, project };
}

function buildText({ name, email, project }) {
  return `Manish Karki

New project enquiry

Name: ${name}
Email: ${email}

Project details:
${project}

Reply to this email to answer ${name}.
Sent from the contact form on manishk.com.np
`;
}

function buildHtml({ name, email, project }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeProject = escapeHtml(project).replace(/\n/g, "<br>");

  // Encoded, so characters like "?" in an address can't add extra mail headers
  const mailto = `mailto:${escapeHtml(encodeURIComponent(email).replace("%40", "@"))}`;

  const field = (label, value) => `
                <tr>
                  <td style="padding:0 0 4px;${FONT}font-size:14px;line-height:20px;color:${COLORS.text};">${label}</td>
                </tr>
                <tr>
                  <td style="padding:0 0 22px;${FONT}font-size:16px;line-height:24px;font-weight:bold;color:${COLORS.ink};word-break:break-word;">${value}</td>
                </tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <title>New project enquiry</title>
</head>
<body style="margin:0;padding:0;background-color:${COLORS.tint};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;">
    ${safeName} sent you a message from your website.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.tint}" style="background-color:${COLORS.tint};">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid ${COLORS.line};border-radius:18px;overflow:hidden;">
          <tr>
            <td height="6" bgcolor="${COLORS.blue}" style="height:6px;background-color:${COLORS.blue};font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <tr>
            <td style="padding:22px 28px;border-bottom:1px solid ${COLORS.line};${FONT}font-size:18px;line-height:24px;font-weight:bold;color:${COLORS.ink};">Manish Karki</td>
          </tr>

          <tr>
            <td style="padding:28px 28px 32px;">
              <p style="margin:0 0 6px;${FONT}font-size:14px;line-height:20px;font-weight:bold;color:${COLORS.blue};">Website contact form</p>
              <h1 style="margin:0 0 26px;${FONT}font-size:28px;line-height:34px;font-weight:bold;color:${COLORS.ink};">New project enquiry</h1>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${field("Name", safeName)}${field(
                "Email",
                `<a href="${mailto}" style="color:${COLORS.blue};text-decoration:underline;">${safeEmail}</a>`
              )}
                <tr>
                  <td style="padding:0 0 8px;${FONT}font-size:14px;line-height:20px;color:${COLORS.text};">Project details</td>
                </tr>
                <tr>
                  <td bgcolor="${COLORS.tint}" style="padding:18px 20px;background-color:${COLORS.tint};border-radius:10px;${FONT}font-size:16px;line-height:26px;color:${COLORS.ink};word-break:break-word;">${safeProject}</td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                <tr>
                  <td align="center" bgcolor="${COLORS.blue}" style="background-color:${COLORS.blue};border-radius:26px;mso-padding-alt:14px 26px;">
                    <a href="${mailto}" style="display:inline-block;padding:14px 26px;${FONT}font-size:16px;line-height:24px;font-weight:bold;color:#ffffff;text-decoration:none;word-break:break-word;">Reply to ${safeName}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 28px 22px;border-top:1px solid ${COLORS.line};${FONT}font-size:13px;line-height:20px;color:${COLORS.text};">Sent from the contact form on <a href="https://www.manishk.com.np/" style="color:${COLORS.blue};text-decoration:underline;">manishk.com.np</a></td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed",
    });
  }

  try {
    const body = req.body || {};

    // Hidden field that only bots fill in. Report success so they don't retry.
    if (body.botcheck) {
      return res.status(200).json({
        success: true,
        message: "Message sent successfully.",
      });
    }

    const enquiry = readEnquiry(body);

    if (enquiry.error) {
      return res.status(400).json({
        success: false,
        error: enquiry.error,
      });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from:
        process.env.CONTACT_FROM_EMAIL ||
        "Portfolio Contact <onboarding@resend.dev>",

      to: [
        process.env.CONTACT_TO_EMAIL ||
          "manish.9846859444@gmail.com",
      ],

      replyTo: enquiry.email,
      subject: `New project enquiry from ${enquiry.name}`,
      html: buildHtml(enquiry),
      text: buildText(enquiry),
    });

    if (error) {
      console.error("Resend error:", error);

      return res.status(500).json({
        success: false,
        error: "Failed to send email.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message sent successfully.",
      id: data?.id,
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return res.status(500).json({
      success: false,
      error: "Something went wrong while sending your message.",
    });
  }
}
