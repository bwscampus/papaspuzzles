import { afterEach, describe, expect, it, vi } from 'vitest';
import { sendAdminAlert } from './sms';

const env = { ...process.env };
afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function configure() {
    process.env.TWILIO_ACCOUNT_SID = 'ACtest';
    process.env.TWILIO_AUTH_TOKEN = 'secret-token';
    process.env.TWILIO_FROM_NUMBER = '+15550000001';
    process.env.ADMIN_ALERT_PHONE = '+15550000002';
}

describe('sendAdminAlert', () => {
    it('does nothing without Twilio settings', async () => {
        delete process.env.TWILIO_AUTH_TOKEN;
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        vi.spyOn(console, 'log').mockImplementation(() => {});
        await sendAdminAlert('hi');
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("logs Twilio's error code and message on a rejection, never the token", async () => {
        configure();
        vi.stubGlobal(
            'fetch',
            vi
                .fn()
                .mockResolvedValue(
                    new Response(JSON.stringify({ code: 21211, message: 'Invalid To number' }), {
                        status: 400,
                    })
                )
        );
        const err = vi.spyOn(console, 'error').mockImplementation(() => {});
        await sendAdminAlert('hi');
        const logged = err.mock.calls.flat().join(' ');
        expect(logged).toContain('400');
        expect(logged).toContain('21211');
        expect(logged).not.toContain('secret-token');
    });

    it('never throws when the request fails', async () => {
        configure();
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
        vi.spyOn(console, 'error').mockImplementation(() => {});
        await expect(sendAdminAlert('hi')).resolves.toBeUndefined();
    });
});
