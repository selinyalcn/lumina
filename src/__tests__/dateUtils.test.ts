import { shiftDeadline } from '@/utils/dateUtils';

const date = new Date(2026, 11, 31, 23, 50);

it('gün ve hafta kaydırınca saat değişmez', () => {
  expect(shiftDeadline(date, 'day', 1)).toEqual(new Date(2027, 0, 1, 23, 50));
  expect(shiftDeadline(date, 'week', -1)).toEqual(new Date(2026, 11, 24, 23, 50));
});

it('saat ve dakika gece yarısını doğru aşar', () => {
  expect(shiftDeadline(date, 'hour', 1)).toEqual(new Date(2027, 0, 1, 0, 50));
  expect(shiftDeadline(date, 'quarter', 1)).toEqual(new Date(2027, 0, 1, 0, 5));
});
