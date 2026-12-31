import { useTaskStore } from '@/store/taskStore';
import { createTask } from '@/services/firebase/tasksService';

jest.mock('@/services/firebase/tasksService', () => ({ createTask: jest.fn() }));

const mockCreateTask = createTask as jest.Mock;
const pending = {
  title: 'Afiş', description: '', assigneeId: 'ali', assigneeDisplayName: '@Ali',
  deadline: new Date(2026, 5, 10, 18), priority: 'low' as const, projectId: 'test',
};

const store = () => useTaskStore.getState();

beforeEach(() => {
  mockCreateTask.mockReset();
  useTaskStore.setState({ tasks: [], pendingTasks: [] });
});

it('iki kişilik mesajdaki görevleri ayrı kartlarda tutar', async () => {
  store().addPendingTasks([
    { task: pending, suggestion: null },
    { task: { ...pending, title: 'Backend', assigneeId: 'veli' }, suggestion: null },
  ]);
  const [first] = store().pendingTasks;
  await store().approvePendingTask(first.key, 'selin', 'Selin');

  expect(mockCreateTask).toHaveBeenCalledTimes(1);
  expect(mockCreateTask.mock.calls[0][0].assigneeId).toBe('ali');
  expect(store().pendingTasks.map((p) => p.task.title)).toEqual(['Backend']);
});

it('öneri kabul edilince kişiyi atar', () => {
  store().addPendingTasks([
    { task: { ...pending, assigneeId: '' }, suggestion: { uid: 'ali', displayName: 'Ali' } },
  ]);
  store().acceptSuggestion(store().pendingTasks[0].key);
  expect(store().pendingTasks[0]).toMatchObject({ suggestion: null, task: { assigneeId: 'ali' } });
});

it('göndere iki kez basılırsa görevi bir kez kaydeder', async () => {
  store().addPendingTasks([{ task: pending, suggestion: null }]);
  const { key } = store().pendingTasks[0];
  const { approvePendingTask } = store();
  await Promise.all([
    approvePendingTask(key, 'selin', 'Selin'),
    approvePendingTask(key, 'selin', 'Selin'),
  ]);
  expect(mockCreateTask).toHaveBeenCalledTimes(1);
});

it('kayıt başarısız olursa kartı geri getirir', async () => {
  mockCreateTask.mockRejectedValueOnce(new Error('ağ hatası'));
  store().addPendingTasks([{ task: pending, suggestion: null }]);
  const { key } = store().pendingTasks[0];
  expect(await store().approvePendingTask(key, 'selin', 'Selin')).toBe(false);
  expect(store().pendingTasks[0].task.title).toBe('Afiş');
});
