import { calculateEfficiency } from '@/algorithms/efficiencyCalculator';
import { getMyTasks, getTaskPermissions, initialAcceptance } from '@/utils/taskPermissions';
import { makeTask } from './helpers';

describe('initialAcceptance', () => {
  it('başkasına atanan görev kabul bekler', () => {
    expect(initialAcceptance('ali', 'selin')).toBe('pending');
  });

  it('kişinin kendine atadığı görev beklemez', () => {
    expect(initialAcceptance('selin', 'selin')).toBe('accepted');
  });

  it('atanmamış veya kayıtlı olmayan kişide kabul beklenmez', () => {
    expect(initialAcceptance('', 'selin')).toBe('accepted');
    expect(initialAcceptance('name:veli', 'selin')).toBe('accepted');
  });
});

describe('getTaskPermissions', () => {
  const pending = makeTask({ assigneeId: 'ali', createdBy: 'selin', acceptance: 'pending' });

  it('görevi yalnızca atanan kişi kabul edebilir', () => {
    expect(getTaskPermissions(pending, 'ali').canRespond).toBe(true);
    expect(getTaskPermissions(pending, 'selin').canRespond).toBe(false);
  });

  it('kabul edilmeden kimse görevi ilerletemez', () => {
    expect(getTaskPermissions(pending, 'ali').canWork).toBe(false);
    expect(getTaskPermissions(pending, 'selin').canWork).toBe(false);
  });

  it('kabul edilen görevi yalnızca atanan kişi ilerletir, oluşturan silebilir', () => {
    const accepted = { ...pending, acceptance: 'accepted' as const };
    expect(getTaskPermissions(accepted, 'ali')).toMatchObject({ canWork: true, canManage: false });
    expect(getTaskPermissions(accepted, 'selin')).toMatchObject({ canWork: false, canManage: true });
  });
});

describe('getMyTasks', () => {
  it('başkasının tamamladığı görev benim skorumu değiştirmez', () => {
    const tasks = [
      makeTask({ assigneeId: 'ali', status: 'done', acceptance: 'accepted' }),
      makeTask({ assigneeId: 'selin', status: 'todo', acceptance: 'accepted' }),
    ];
    expect(calculateEfficiency(getMyTasks(tasks, 'selin')).completed).toBe(0);
    expect(calculateEfficiency(getMyTasks(tasks, 'ali')).completed).toBe(1);
  });

  it('kabul edilmemiş görevleri saymaz', () => {
    const tasks = [makeTask({ assigneeId: 'ali', acceptance: 'pending' })];
    expect(getMyTasks(tasks, 'ali')).toHaveLength(0);
  });
});

it('eski görev yalnızca silinebilir', () => {
  const legacy = makeTask({ assigneeId: 'ali', createdBy: 'user-001' });
  expect(getTaskPermissions(legacy, 'ali')).toEqual({
    canRespond: false, canWork: false, canManage: false, canDelete: true,
  });
});
