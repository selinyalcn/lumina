import { applySubtasks, hasOpenSubtasks } from '@/utils/taskUtils';
import { makeTask } from './helpers';

const subtasks = (...completed: boolean[]) =>
  completed.map((isCompleted, i) => ({ id: `s${i}`, title: `Alt ${i}`, isCompleted }));

describe('applySubtasks', () => {
  it('bir alt görev bitince görev Bitti olmaz, Yapılıyor olur', () => {
    const result = applySubtasks({ status: 'todo' }, subtasks(true, false, false));
    expect(result).toMatchObject({ status: 'in_progress', progress: 33 });
  });

  it('bütün alt görevler bitince görev Bitti olur', () => {
    const result = applySubtasks({ status: 'in_progress' }, subtasks(true, true));
    expect(result).toMatchObject({ status: 'done', progress: 100 });
  });

  it('biten göreve yeni alt görev eklenince görev yeniden açılır', () => {
    expect(applySubtasks({ status: 'done' }, subtasks(true, true, false)).status).toBe('in_progress');
  });
});

it('açık alt görevi olan görevi tanır', () => {
  expect(hasOpenSubtasks(makeTask({ subtasks: subtasks(true, false) }))).toBe(true);
  expect(hasOpenSubtasks(makeTask({ subtasks: subtasks(true, true) }))).toBe(false);
});
