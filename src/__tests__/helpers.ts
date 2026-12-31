import { Task } from '@/types/Task';

let nextId = 1;

// Testte önemli olan alanlar verilir, kalanı varsayılan değerle dolar
export const makeTask = (overrides: Partial<Task>): Task =>
  ({
    id: `task-${nextId++}`,
    title: 'Görev',
    description: '',
    status: 'todo',
    priority: 'medium',
    assigneeId: 'ali',
    assigneeDisplayName: '@Ali',
    deadline: new Date(2026, 5, 10, 17, 0),
    createdAt: new Date(2026, 5, 1),
    updatedAt: new Date(2026, 5, 1),
    progress: 0,
    subtasks: [],
    projectId: 'test',
    ...overrides,
  }) as Task;
