import { calculateEfficiency, calculateWeeklyWorkload } from '@/algorithms/efficiencyCalculator';
import { makeTask } from './helpers';

// 10 Haziran 2026, Çarşamba 12:00
const now = new Date(2026, 5, 10, 12, 0);

describe('calculateEfficiency', () => {
  it('görev yoksa skor 0 olur', () => {
    expect(calculateEfficiency([], now).score).toBe(0);
  });

  it('tüm görevler zamanında bittiyse skor 100 olur', () => {
    const tasks = [
      makeTask({ status: 'done', deadline: new Date(2026, 5, 9), updatedAt: new Date(2026, 5, 8) }),
    ];
    expect(calculateEfficiency(tasks, now).score).toBe(100);
  });

  it('geç biten görev zamanında teslim puanı almaz', () => {
    const tasks = [
      makeTask({ status: 'done', deadline: new Date(2026, 5, 8), updatedAt: new Date(2026, 5, 9) }),
    ];
    expect(calculateEfficiency(tasks, now).score).toBe(70);
  });

  it('geciken görev skoru düşürür', () => {
    const result = calculateEfficiency([makeTask({ deadline: new Date(2026, 5, 9) })], now);
    expect(result.overdue).toBe(1);
    expect(result.score).toBe(25);
  });
});

describe('calculateWeeklyWorkload', () => {
  it('yalnızca bu haftanın görevlerini sayar', () => {
    const week = calculateWeeklyWorkload(
      [
        makeTask({ deadline: new Date(2026, 5, 3, 17) }),   // geçen Çarşamba
        makeTask({ deadline: new Date(2026, 5, 11, 17) }),  // bu Perşembe
        makeTask({ deadline: new Date(2026, 5, 17, 17) }),  // gelecek Çarşamba
      ],
      now
    );
    expect(week.map((d) => d.todo)).toEqual([0, 0, 0, 1, 0, 0, 0]);
    expect(week.every((d) => d.overdue === 0)).toBe(true);
  });

  it('pazartesi ve pazar sınırlarını haftaya dahil eder', () => {
    const week = calculateWeeklyWorkload(
      [
        makeTask({ status: 'done', deadline: new Date(2026, 5, 8, 0, 0) }),
        makeTask({ deadline: new Date(2026, 5, 14, 23, 59) }),
      ],
      now
    );
    expect(week[0].completed).toBe(1);
    expect(week[6].todo).toBe(1);
  });

  it('geciken görevi yalnızca geciken grubunda sayar', () => {
    const [, tuesday] = calculateWeeklyWorkload(
      [makeTask({ status: 'in_progress', deadline: new Date(2026, 5, 9, 17) })],
      now
    );
    expect(tuesday).toMatchObject({ overdue: 1, inProgress: 0, todo: 0, completed: 0 });
  });
});
