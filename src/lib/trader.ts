import { getPool, type Queryable } from './db';
import type { TraderStatus } from './types';

/** Every trade is two of the trader's puzzles for one of ours, for everyone, every time. */
export const REQUIRED_GIVEN_COUNT = 2;

export function requiredGivenCount(): number {
    return REQUIRED_GIVEN_COUNT;
}

export async function getTraderStatus(email: string, client: Queryable = getPool()): Promise<TraderStatus> {
    const { rows } = await client.query<{ balance: number; added: number; taken: number }>(
        'select credit_balance($1) as balance, puzzles_added($1) as added, puzzles_taken($1) as taken',
        [email]
    );
    const balance = rows[0]?.balance ?? -1;
    return {
        returning: balance >= 0,
        requiredGiven: requiredGivenCount(),
        balance,
        puzzlesAdded: rows[0]?.added ?? 0,
        puzzlesTaken: rows[0]?.taken ?? 0,
    };
}
