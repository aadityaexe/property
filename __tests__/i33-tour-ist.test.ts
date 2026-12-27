import { parseIstDateTime } from '@/lib/datetime-ist';

describe('I33: Asia/Kolkata tour date/time validation', () => {
  test('parses valid 24h and 12h IST times into UTC Date', () => {
    const d24 = parseIstDateTime('2027-06-15', '10:30');
    expect(d24?.toISOString()).toBe('2027-06-15T05:00:00.000Z');

    const d12 = parseIstDateTime('2027-06-15', '2:15 PM');
    expect(d12?.toISOString()).toBe('2027-06-15T08:45:00.000Z');
  });

  test('rejects invalid dates and times', () => {
    expect(parseIstDateTime('not-a-date', '10:00')).toBeNull();
    expect(parseIstDateTime('2027-06-15', '25:00')).toBeNull();
    expect(parseIstDateTime('2027-06-15', '13:00 PM')).toBeNull();
  });
});
