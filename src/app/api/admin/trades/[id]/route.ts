import { handle, ok, readJson } from '@/lib/api';
import { requireAdmin } from '@/lib/auth';
import { cancelTrade, completeTrade } from '@/lib/services/trades';
import { sendTradeAcceptedEmail } from '@/lib/tradeEmails';
import { validateEnum, validateUuid } from '@/lib/validate';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

export const POST = handle<Ctx>('admin/trades/[id]', async (request, { params }) => {
    await requireAdmin();
    const id = validateUuid((await params).id, 'id', 'Trade');
    const action = validateEnum(
        (await readJson(request)).action,
        ['complete', 'cancel'] as const,
        'action',
        'Action'
    );
    if (action === 'cancel') return ok(await cancelTrade(id));
    const trade = await completeTrade(id);
    // The trade is already accepted; a failed email must not undo it or show an error.
    await sendTradeAcceptedEmail({
        traderName: trade.traderName,
        traderEmail: trade.traderEmail,
        puzzleName: trade.received.name,
    }).catch((error) => console.error('[admin/trades] accepted email failed', error));
    return ok(trade);
});
