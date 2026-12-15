/**
 * Owner text alerts through Twilio's REST API (no SDK needed). Needs TWILIO_ACCOUNT_SID,
 * TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER (your Twilio number) and ADMIN_ALERT_PHONE (where alerts go).
 * Without them nothing is sent. Alerts are best effort: they never throw and never carry more
 * than a short event name, so a Twilio outage cannot break a trade, donation or signup.
 */
export async function sendAdminAlert(message: string): Promise<void> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    const to = process.env.ADMIN_ALERT_PHONE;
    if (!sid || !token || !from || !to) {
        console.log('[sms] Twilio not configured; alert skipped.');
        return;
    }
    try {
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
            method: 'POST',
            headers: {
                Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ To: to, From: from, Body: `Papa's Puzzles: ${message}` }),
        });
        if (!res.ok) {
            // Twilio explains a rejection in its JSON body (code + message). Log only those two
            // fields, never the request, so credentials can't end up in the server log.
            const detail = (await res.json().catch(() => null)) as { code?: number; message?: string } | null;
            console.error(
                `[sms] Twilio returned ${res.status}` +
                    (detail
                        ? ` (code ${detail.code ?? '?'}: ${String(detail.message ?? '').slice(0, 200)})`
                        : '')
            );
        }
    } catch (error) {
        console.error('[sms] alert failed', error);
    }
}
