import { checkWorkloadLimit, detectConflict, getTaskWarning } from '@/algorithms/conflictDetector';
import { makeTask } from './helpers';

const at = (day: number, hour: number, minute = 0) => new Date(2026, 5, day, hour, minute);

describe('detectConflict', () => {
  const existing = [makeTask({ title: 'Logo', deadline: at(10, 17) })];

  it('aynı kişiye 2 saatten yakın teslimde uyarır', () => {
    const result = detectConflict(at(10, 18, 30), 'ali', existing);
    expect(result.hasConflict).toBe(true);
    expect(result.conflictingTaskTitle).toBe('Logo');
  });

  it('2 saatten uzak teslimde uyarmaz', () => {
    expect(detectConflict(at(10, 19, 1), 'ali', existing).hasConflict).toBe(false);
  });

  it('gece yarısını aşan yakın teslimleri yakalar', () => {
    const lateTask = [makeTask({ deadline: at(10, 23, 30) })];
    expect(detectConflict(at(11, 0, 30), 'ali', lateTask).hasConflict).toBe(true);
  });

  it('başka kişinin görevini saymaz', () => {
    expect(detectConflict(at(10, 17), 'veli', existing).hasConflict).toBe(false);
  });

  it('tamamlanmış görevi saymaz', () => {
    const done = [makeTask({ deadline: at(10, 17), status: 'done' })];
    expect(detectConflict(at(10, 17), 'ali', done).hasConflict).toBe(false);
  });
});

describe('checkWorkloadLimit', () => {
  const threeTasks = [9, 12, 15].map((hour) => makeTask({ deadline: at(10, hour) }));

  it('o gün 3 görevi olan kişide limiti bildirir', () => {
    expect(checkWorkloadLimit(at(10, 20), 'ali', threeTasks)).toBe(true);
  });

  it('başka bir günde limite takılmaz', () => {
    expect(checkWorkloadLimit(at(11, 20), 'ali', threeTasks)).toBe(false);
  });
});

describe('getTaskWarning', () => {
  it('atanmamış görevde uyarmaz', () => {
    const existing = [makeTask({ assigneeId: '', deadline: at(10, 17) })];
    expect(getTaskWarning({ assigneeId: '', deadline: at(10, 17) }, existing)).toBeNull();
  });

  it('reddedilen görevi çakışma saymaz', () => {
    const existing = [makeTask({ deadline: at(10, 17), acceptance: 'rejected' })];
    expect(getTaskWarning({ assigneeId: 'ali', deadline: at(10, 17) }, existing)).toBeNull();
  });
});
