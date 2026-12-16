import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./email', () => ({ sendEmail: vi.fn() }));
vi.mock('./sms', () => ({ sendAdminAlert: vi.fn() }));

import { alertRecipients, notifyAdmin } from './alerts';
import { sendEmail } from './email';
import { sendAdminAlert } from './sms';

const env = { ...process.env };
beforeEach(() => {
    vi.mocked(sendEmail).mockResolvedValue({ sent: true });
});
afterEach(() => {
    process.env = { ...env };
    vi.clearAllMocks();
});

describe('alerts', () => {
    it('reads the admin emails, trimmed, ignoring blanks', () => {
        process.env.ADMIN_EMAILS = ' a@b.co , ,c@d.co ';
        expect(alertRecipients()).toEqual(['a@b.co', 'c@d.co']);
    });

    it('emails every admin and tries the text, with only the short message', async () => {
        process.env.ADMIN_EMAILS = 'a@b.co,c@d.co';
        await notifyAdmin('New trade submitted.');
        expect(sendEmail).toHaveBeenCalledTimes(2);
        expect(sendAdminAlert).toHaveBeenCalledWith('New trade submitted.');
    });

    it('never throws when the email fails', async () => {
        process.env.ADMIN_EMAILS = 'a@b.co';
        vi.mocked(sendEmail).mockRejectedValue(new Error('down'));
        vi.spyOn(console, 'error').mockImplementation(() => {});
        await expect(notifyAdmin('x')).resolves.toBeUndefined();
    });
});
