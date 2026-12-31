import { subscribeToProjects } from '@/services/firebase/projectsService';
import { useProjectStore } from '@/store/projectStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('@/services/firebase/projectsService', () => ({ subscribeToProjects: jest.fn() }));

const market = { id: 'market', name: 'Market', createdBy: 'selin' };
const store = () => useProjectStore.getState();
let sendList: (projects: (typeof market)[], isFromServer: boolean) => void;

beforeEach(() => {
  useProjectStore.setState({ selectedId: 'market', isLoaded: false });
  (subscribeToProjects as jest.Mock).mockImplementation((onUpdate) => {
    sendList = onUpdate;
    return () => {};
  });
  store().subscribe();
});

it('internet yokken boş liste gelirse seçili proje değişmez', () => {
  sendList([], false);
  expect(store().selectedId).toBe('market');
  sendList([market], true);
  expect(store().selectedId).toBe('market');
});

it('seçili proje gerçekten silindiyse varsayılana döner', () => {
  sendList([], true);
  expect(store().selectedId).toBe('lumina-demo-project');
});
