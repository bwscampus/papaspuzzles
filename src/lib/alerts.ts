import { sendEmail } from './email';
import { sendAdminAlert } from './sms';

/** The owner's alert inboxes: the admin emails already configured for the site. */
export function alertRecipients(): string[] {
    return (process.env.ADMIN_EMAILS ?? '')
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean);
}

/**
 * Tells the owner something happened on the site, by email and by text (when Twilio is set up for
 * real texts). Best effort: nothing here ever throws, so a failed alert can't break a trade,
 * donation or signup. The message is a fixed short sentence with no personal details.
 */
export async function notifyAdmin(message: string): Promise<void> {
    const emails = alertRecipients().map((to) =>
        sendEmail({
            to,
            subject: `Papa's Puzzles: ${message}`,
            text: `${message}\n\nOpen the admin area to see the details.`,
        }).catch((error) => console.error('[alerts] email failed', error))
    );
    await Promise.all([sendAdminAlert(message), ...emails]);
}
