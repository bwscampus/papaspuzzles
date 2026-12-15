import { sendEmail } from './email';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Sent when the owner accepts a trade. */
export async function sendTradeAcceptedEmail(trade: {
    traderName: string;
    traderEmail: string;
    puzzleName: string;
}): Promise<void> {
    const name = trade.traderName.trim() || 'there';
    const paragraphs = [
        `Hi ${name}, your trade for "${trade.puzzleName}" has been accepted!`,
        "I've partnered with the Brentwood Starbucks to host a Papa's Puzzles drop-off shelf, and I'm building the shelf for them now, in the size and colors they approved.",
        'Until the shelf is in place, trades happen at my house or somewhere in between me and you. Reply to this email and we will pick a spot and time that works.',
        "Thanks for trading with Papa's Puzzles!",
    ];
    await sendEmail({
        to: trade.traderEmail,
        subject: "Your Papa's Puzzles trade was accepted",
        text: paragraphs.join('\n\n'),
        html: paragraphs.map((p) => `<p>${esc(p)}</p>`).join(''),
    });
}
