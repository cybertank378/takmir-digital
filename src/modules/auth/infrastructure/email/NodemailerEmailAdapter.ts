import nodemailer from "nodemailer";
import type { EmailMessage, EmailSenderPort } from "@/modules/auth/domain/interfaces/AuthPorts";

export class NodemailerEmailAdapter implements EmailSenderPort {
  async send(message: EmailMessage): Promise<void> {
    const host = process.env.SMTP_HOST?.trim();
    const port = Number(process.env.SMTP_PORT ?? "587");
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS;
    const rawFrom = process.env.SMTP_FROM?.trim() ?? "";
    const from =
      rawFrom && !rawFrom.includes("akunanda@gmail.com")
        ? rawFrom
        : user
          ? `Verifikasi TakmirDigital LTMNU <${user}>`
          : "TakmirDigital LTMNU <noreply@ltmnutangerang.or.id>";

    if (!host) {
      if (process.env.NODE_ENV !== "production") {
        // Local dev fallback when SMTP server is not configured (never logs passwords)
        console.info(
          `[email:dev-fallback] To: ${message.to} | Subject: ${message.subject} | Text: ${message.text}`,
        );
        return;
      }
      throw new Error("SMTP_HOST wajib dikonfigurasi di environment produksi.");
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: user && pass ? { user, pass } : undefined,
    });

    await transporter.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });
  }
}
