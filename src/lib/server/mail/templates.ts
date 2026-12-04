import { PUBLIC_SITE_URL, PUBLIC_WHATSAPP_NUMBER } from "$app/env/public";

export interface EmailTemplateOutput {
  subject: string;
  html: string;
  text: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

/** Escapes untrusted text before interpolating into HTML emails. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

/** Strips CR/LF characters so user input cannot inject email subject headers. */
function cleanSubjectLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function renderEmailLayout(input: { title: string; bodyHtml: string }): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(input.title)}</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;line-height:1.6;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;background-color:#0f766e;color:#ffffff;">
          <strong style="font-size:18px;letter-spacing:-0.01em;">Bondhu Care</strong>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          ${input.bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 24px;background-color:#f1f5f9;color:#475569;font-size:12px;">
          Bondhu Care · Medical Facilitation in India · <a href="${escapeHtml(PUBLIC_SITE_URL)}" style="color:#0f766e;">${escapeHtml(PUBLIC_SITE_URL)}</a>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export interface StaffNewInquiryEmailInput {
  inquiryId: string;
  referenceCode: string;
  patientName: string;
  email: string;
  phone: string;
  whatsappNumber?: string | null;
  country: string;
  patientOrigin: "indian" | "international";
  preferredHospitalName?: string | null;
  preferredDoctorName?: string | null;
  preferredTreatmentName?: string | null;
  message: string;
  attachmentCount: number;
}

export function staffNewInquiryEmail(input: StaffNewInquiryEmailInput): EmailTemplateOutput {
  const adminUrl = `${PUBLIC_SITE_URL}/admin/inquiries/${encodeURIComponent(input.inquiryId)}`;
  const subject = cleanSubjectLine(
    `[New Inquiry ${input.referenceCode}] ${input.patientName} (${input.country})`
  );

  const rows: Array<[string, string]> = [
    ["Reference", input.referenceCode],
    ["Patient", input.patientName],
    ["Origin", input.patientOrigin === "international" ? "International" : "Indian"],
    ["Country", input.country],
    ["Email", input.email],
    ["Phone", input.phone]
  ];
  if (input.whatsappNumber) rows.push(["WhatsApp", input.whatsappNumber]);
  if (input.preferredHospitalName) rows.push(["Hospital", input.preferredHospitalName]);
  if (input.preferredDoctorName) rows.push(["Doctor", input.preferredDoctorName]);
  if (input.preferredTreatmentName) rows.push(["Treatment", input.preferredTreatmentName]);
  rows.push(["Medical Reports", `${input.attachmentCount} file(s)`]);

  const tableRowsHtml = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#475569;font-weight:600;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;">${escapeHtml(val)}</td></tr>`
    )
    .join("");

  const html = renderEmailLayout({
    title: subject,
    bodyHtml: `
      <h2 style="margin:0 0 12px;font-size:18px;">New Patient Inquiry Received</h2>
      <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;font-size:14px;border-collapse:collapse;">
        ${tableRowsHtml}
      </table>
      <div style="margin:16px 0;padding:12px 16px;background:#f8fafc;border-left:3px solid #0f766e;font-size:14px;white-space:pre-wrap;">${escapeHtml(input.message)}</div>
      <p style="margin:20px 0 0;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;">Open Case in Admin</a>
      </p>
    `
  });

  const textLines = [
    "New Patient Inquiry Received",
    ...rows.map(([label, val]) => `${label}: ${val}`),
    "",
    "Message:",
    input.message,
    "",
    `Open in Admin: ${adminUrl}`
  ];

  return { subject, html, text: textLines.join("\n") };
}

export interface PatientInquiryConfirmationInput {
  referenceCode: string;
  patientName: string;
  patientOrigin: "indian" | "international";
  preferredHospitalName?: string | null;
  preferredTreatmentName?: string | null;
}

export function patientInquiryConfirmationEmail(
  input: PatientInquiryConfirmationInput
): EmailTemplateOutput {
  const subject = cleanSubjectLine(
    `We received your medical opinion request (${input.referenceCode})`
  );
  const whatsappUrl = `https://wa.me/${PUBLIC_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello Bondhu Care, my inquiry reference is ${input.referenceCode}.`
  )}`;

  const contextItems: string[] = [];
  if (input.preferredTreatmentName) {
    contextItems.push(
      `<li><strong>Treatment / Procedure:</strong> ${escapeHtml(input.preferredTreatmentName)}</li>`
    );
  }
  if (input.preferredHospitalName) {
    contextItems.push(
      `<li><strong>Preferred Hospital:</strong> ${escapeHtml(input.preferredHospitalName)}</li>`
    );
  }

  const nextStepsCopy =
    input.patientOrigin === "international"
      ? "Our medical care coordinator will review your clinical details with specialist doctors and assist you with treatment options, doctor teleconsultation, and medical visa documentation."
      : "Our medical care coordinator will review your details with specialist doctors and help schedule your hospital consultation.";

  const html = renderEmailLayout({
    title: subject,
    bodyHtml: `
      <h2 style="margin:0 0 12px;font-size:18px;">Thank you, ${escapeHtml(input.patientName)}</h2>
      <p style="margin:0 0 12px;">We have received your request. Please keep your reference code handy when speaking with our care team:</p>
      <p style="margin:0 0 16px;padding:12px 16px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:6px;font-size:16px;font-weight:700;color:#0f766e;">
        Reference Code: ${escapeHtml(input.referenceCode)}
      </p>
      ${contextItems.length > 0 ? `<ul style="margin:0 0 16px;padding-left:20px;">${contextItems.join("")}</ul>` : ""}
      <p style="margin:0 0 12px;">${escapeHtml(nextStepsCopy)}</p>
      <p style="margin:0 0 16px;color:#475569;font-size:13px;">
        <strong>Direct Hospital Payment:</strong> Bondhu Care provides free treatment guidance and hospital coordination. Patients always pay hospitals directly.
      </p>
      <p style="margin:0;">
        Need urgent assistance? <a href="${escapeHtml(whatsappUrl)}" style="color:#0f766e;font-weight:600;">Message our care team on WhatsApp</a>.
      </p>
    `
  });

  const text = [
    `Thank you, ${input.patientName}.`,
    `Your Bondhu Care reference code is: ${input.referenceCode}`,
    ...(input.preferredTreatmentName ? [`Treatment: ${input.preferredTreatmentName}`] : []),
    ...(input.preferredHospitalName ? [`Preferred Hospital: ${input.preferredHospitalName}`] : []),
    "",
    nextStepsCopy,
    "",
    "Note: Bondhu Care offers free care coordination; patients pay hospitals directly.",
    `WhatsApp support: ${whatsappUrl}`
  ].join("\n");

  return { subject, html, text };
}

export function staffWelcomeResetEmail(input: {
  name: string;
  role: string;
  setPasswordUrl: string;
}): EmailTemplateOutput {
  const subject = cleanSubjectLine("Your Bondhu Care Staff Account — Set Your Password");

  const html = renderEmailLayout({
    title: subject,
    bodyHtml: `
      <h2 style="margin:0 0 12px;font-size:18px;">Welcome to Bondhu Care, ${escapeHtml(input.name)}</h2>
      <p style="margin:0 0 12px;">A staff account has been created for you with the <strong>${escapeHtml(input.role)}</strong> role.</p>
      <p style="margin:0 0 16px;">Use the one-time link below to set your password and sign in to the admin portal:</p>
      <p style="margin:0 0 16px;">
        <a href="${escapeHtml(input.setPasswordUrl)}" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;">Set Your Password</a>
      </p>
      <p style="margin:0;color:#475569;font-size:12px;">If the button doesn't work, copy this URL into your browser:<br />${escapeHtml(input.setPasswordUrl)}</p>
    `
  });

  const text = [
    `Welcome to Bondhu Care, ${input.name}.`,
    `Role: ${input.role}`,
    "",
    `Set your password using this one-time link: ${input.setPasswordUrl}`
  ].join("\n");

  return { subject, html, text };
}

export function staffPasswordResetEmail(input: {
  name: string;
  resetUrl: string;
}): EmailTemplateOutput {
  const subject = cleanSubjectLine("Reset your Bondhu Care Admin password");

  const html = renderEmailLayout({
    title: subject,
    bodyHtml: `
      <h2 style="margin:0 0 12px;font-size:18px;">Password Reset Request</h2>
      <p style="margin:0 0 12px;">Hello ${escapeHtml(input.name)}, we received a request to reset your Bondhu Care admin password.</p>
      <p style="margin:0 0 16px;">
        <a href="${escapeHtml(input.resetUrl)}" style="display:inline-block;padding:10px 18px;background:#0f766e;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:600;">Reset Password</a>
      </p>
      <p style="margin:0;color:#475569;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
    `
  });

  const text = [
    `Hello ${input.name},`,
    "",
    `Reset your Bondhu Care password here: ${input.resetUrl}`,
    "If you did not request this, you can safely ignore this email."
  ].join("\n");

  return { subject, html, text };
}
