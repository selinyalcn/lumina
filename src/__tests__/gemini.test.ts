import { extractTasksFromMessage } from '@/server/gemini';

const reply = (status: number, body: object) =>
  ({ ok: status === 200, status, statusText: '', json: async () => body, headers: new Headers() }) as Response;
const success = reply(200, {
  candidates: [{ content: { role: 'model', parts: [{ text: '{"tasks":[{"title":"Logo"}]}' }] } }],
});
const busy = reply(503, { error: { message: 'high demand' } });

const mockFetch = jest.fn();
const usedModels = () =>
  mockFetch.mock.calls.map(([url]) => String(url).match(/models\/([^:]+)/)?.[1]);

beforeEach(() => {
  process.env.GEMINI_API_KEY = 'test';
  mockFetch.mockReset();
  globalThis.fetch = mockFetch;
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

it('ana model yoğunsa yedek modele geçer', async () => {
  mockFetch.mockResolvedValueOnce(busy).mockResolvedValueOnce(busy).mockResolvedValueOnce(success);
  expect(await extractTasksFromMessage('Logo', [], '2026-06-10T12:00:00')).toEqual([{ title: 'Logo' }]);
  expect(usedModels()).toEqual(['gemini-3.6-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite']);
});

it('bağlantı koparsa yeniden dener', async () => {
  mockFetch.mockRejectedValueOnce(new Error('network lost')).mockResolvedValueOnce(success);
  expect(await extractTasksFromMessage('Logo', [], '2026-06-10T12:00:00')).toHaveLength(1);
});

it('geçersiz anahtarda yeniden denemez', async () => {
  mockFetch.mockResolvedValue(reply(403, { error: { message: 'forbidden' } }));
  await expect(extractTasksFromMessage('Logo', [], '2026-06-10T12:00:00')).rejects.toThrow();
  expect(mockFetch).toHaveBeenCalledTimes(1);
});

it('iki model de yoğunsa anlaşılır bir hata verir', async () => {
  mockFetch.mockResolvedValue(busy);
  await expect(extractTasksFromMessage('Logo', [], 'şimdi')).rejects.toMatchObject({ status: 503 });
});

it('anahtar tanımlı değilse Gemini\'ye gitmez', async () => {
  delete process.env.GEMINI_API_KEY;
  await expect(extractTasksFromMessage('Logo', [], 'şimdi')).rejects.toMatchObject({ status: 500 });
  expect(mockFetch).not.toHaveBeenCalled();
});
