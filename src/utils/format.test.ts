import { describe, it, expect } from 'vitest';
import { formatNumber, truncateText, sanitizeHtml, generateInitials } from './format';

describe('formatNumber', () => {
  it('returns plain number for values under 1000', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(42)).toBe('42');
    expect(formatNumber(999)).toBe('999');
  });

  it('formats thousands with K suffix', () => {
    expect(formatNumber(1000)).toBe('1K');
    expect(formatNumber(1500)).toBe('1.5K');
    expect(formatNumber(10000)).toBe('10K');
    expect(formatNumber(999999)).toBe('1000K');
  });

  it('formats millions with M suffix', () => {
    expect(formatNumber(1000000)).toBe('1M');
    expect(formatNumber(2500000)).toBe('2.5M');
  });
});

describe('truncateText', () => {
  it('returns original text when under max length', () => {
    expect(truncateText('hello', 10)).toBe('hello');
  });

  it('truncates text and adds ellipsis', () => {
    expect(truncateText('hello world', 5)).toBe('hello...');
  });

  it('handles exact length', () => {
    expect(truncateText('hello', 5)).toBe('hello');
  });

  it('trims trailing whitespace before ellipsis', () => {
    expect(truncateText('hello world test', 6)).toBe('hello...');
  });
});

describe('sanitizeHtml', () => {
  it('escapes HTML special characters', () => {
    expect(sanitizeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;',
    );
  });

  it('escapes ampersands', () => {
    expect(sanitizeHtml('a & b')).toBe('a &amp; b');
  });

  it('escapes single quotes', () => {
    expect(sanitizeHtml("it's")).toBe('it&#039;s');
  });

  it('returns empty string for empty input', () => {
    expect(sanitizeHtml('')).toBe('');
  });

  it('preserves safe text', () => {
    expect(sanitizeHtml('Hello World 123')).toBe('Hello World 123');
  });
});

describe('generateInitials', () => {
  it('generates two-letter initials from full name', () => {
    expect(generateInitials('Ana Silva')).toBe('AS');
  });

  it('generates single initial from single name', () => {
    expect(generateInitials('Ana')).toBe('A');
  });

  it('takes first two words only', () => {
    expect(generateInitials('Ana Maria Silva')).toBe('AM');
  });

  it('handles uppercase input', () => {
    expect(generateInitials('ANA SILVA')).toBe('AS');
  });
});
