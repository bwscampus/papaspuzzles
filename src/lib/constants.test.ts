import { describe, expect, it } from 'vitest';
import {
    MAX_PIECES,
    MIN_PIECES,
    PIECE_RANGES,
    SERVICE_ZIPS,
    isServiceZip,
    normalizeZip,
    isEmail,
    normalizeEmail,
    pieceLabel,
    pieceRange,
} from './constants';

describe('isEmail', () => {
    it('accepts padded and mixed-case addresses', () => {
        expect(isEmail('  Ada@Example.COM ')).toBe(true);
        expect(normalizeEmail('  Ada@Example.COM ')).toBe('ada@example.com');
    });
    it('rejects malformed addresses the server would also reject', () => {
        expect(isEmail('nope')).toBe(false);
        expect(isEmail('a@b')).toBe(false);
        expect(isEmail("o'brien@x.com")).toBe(false);
    });
});

describe('normalizeZip', () => {
    it('returns the 5-digit form or null', () => {
        expect(normalizeZip(' 90012-1234 ')).toBe('90012');
        expect(normalizeZip('9001')).toBeNull();
    });
});

describe('isServiceZip', () => {
    it('flags ZIPs by list, and missing or malformed ones as outside', () => {
        expect(isServiceZip('90049')).toBe(true);
        expect(isServiceZip('10001')).toBe(false);
        expect(isServiceZip(null)).toBe(false);
        expect(isServiceZip('10001', [])).toBe(true);
    });
    it('holds unique 5-digit strings', () => {
        for (const zip of SERVICE_ZIPS) expect(zip).toMatch(/^\d{5}$/);
        expect(new Set(SERVICE_ZIPS).size).toBe(SERVICE_ZIPS.length);
    });
});

describe('pieceLabel', () => {
    it('shows the exact count', () => {
        expect(pieceLabel(500)).toBe('500');
        expect(pieceLabel(2000)).toBe('2000');
        expect(pieceLabel(759)).toBe('759');
    });
});

describe('PIECE_RANGES', () => {
    it('covers every count from MIN_PIECES to MAX_PIECES with no gaps or overlaps', () => {
        expect(PIECE_RANGES[0].min).toBe(MIN_PIECES);
        expect(PIECE_RANGES[PIECE_RANGES.length - 1].max).toBe(MAX_PIECES);
        for (let i = 1; i < PIECE_RANGES.length; i++) {
            expect(PIECE_RANGES[i].min).toBe(PIECE_RANGES[i - 1].max + 1);
        }
    });
    it('looks up a bucket by key', () => {
        expect(pieceRange('301-500')).toMatchObject({ min: 301, max: 500 });
        expect(pieceRange('500')).toBeNull();
    });
});
