import { BrevoClient } from "@getbrevo/brevo";

let client: BrevoClient | undefined;

function getClient() {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) throw new Error("BREVO_API_KEY is not set.");
    return (client ??= new BrevoClient({ apiKey }));
}

interface SendEmailInput {
    to: { email: string; name: string };
    subject: string;
    html: string;
}

export async function sendEmail({ to, subject, html }: SendEmailInput) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL;
    if (!senderEmail) throw new Error("BREVO_SENDER_EMAIL is not set.");

    await getClient().transactionalEmails.sendTransacEmail({
        subject,
        htmlContent: html,
        sender: { name: process.env.BREVO_SENDER_NAME ?? "QuickStay", email: senderEmail },
        to: [{ email: to.email, name: to.name }],
    });
}