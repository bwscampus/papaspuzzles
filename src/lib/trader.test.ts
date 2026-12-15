import { describe, expect, it } from 'vitest';
import { requiredGivenCount } from './trader';

describe('requiredGivenCount', () => {
    it('is always two: every trade is two puzzles for one', () => {
        expect(requiredGivenCount()).toBe(2);
    });
});
