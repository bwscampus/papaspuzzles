import { handle, ok, readJson, validationError } from '@/lib/api';
import { getCurrentUser } from '@/lib/auth';
import { MAX_NAME_LENGTH } from '@/lib/constants';
import { clientIp, rateLimit } from '@/lib/rateLimit';
import { sendAdminAlert } from '@/lib/sms';
import { submitTrade } from '@/lib/services/trades';
import {
    validateDate,
    validateDropoffSlot,
    validateEmail,
    validatePuzzleInputs,
    validateString,
    validateUuid,
    validateZip,
} from '@/lib/validate';

export const dynamic = 'force-dynamic';

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

export const POST = handle('trades', async (request) => {
    rateLimit(`trades:${clientIp(request)}`, 10, 60 * 60 * 1000);
    const body = await readJson(request);
    const user = await getCurrentUser();

    const name = validateString(body.name, 'name', 'Name', MAX_NAME_LENGTH);
    const email = user ? user.email : validateEmail(body.email);
    const zip = validateZip(body.zip);
    const wantedPuzzleId = validateUuid(body.wantedPuzzleId, 'wantedPuzzleId', 'The puzzle you want');
    // The service enforces the exact count: max(1, 1 - balance), so 2 at the starting -1
    // and more only while earlier trades are still pending. The cap here just bounds the payload.
    const givenPuzzles = validatePuzzleInputs(body.givenPuzzles, 'givenPuzzles', { min: 1, max: 6 });
    const dropoffDate = validateDate(body.dropoffDate, 'dropoffDate', 'Drop-off date');
    if (dropoffDate < todayIso())
        throw validationError('Drop-off date must be today or later.', 'dropoffDate');
    const dropoffSlot = validateDropoffSlot(body.dropoffSlot);

    const result = await submitTrade({
        name,
        email,
        zip,
        wantedPuzzleId,
        givenPuzzles,
        dropoffDate,
        dropoffSlot,
    });
    await sendAdminAlert('New trade submitted. Check the admin Trades tab.');
    return ok(result, 201);
});
