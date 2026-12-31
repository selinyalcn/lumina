/** @jest-environment node */
import { generateKeyPair, SignJWT } from 'jose';
import { extractTasksFromMessage } from '@/server/gemini';
import { POST } from '../../app/api/extract-tasks+api';

const mockKey: { current?: CryptoKey } = {};
jest.mock('jose', () => ({
  ...jest.requireActual('jose'),
  createRemoteJWKSet: () => async () => mockKey.current,
}));
jest.mock('@/server/gemini', () => ({ extractTasksFromMessage: jest.fn() }));

const mockExtract = extractTasksFromMessage as jest.Mock;
let privateKey: CryptoKey;
const body = { message: 'Logo', team: ['Ali'], now: '2026-06-10T12:00:00' };

const createToken = (uid: string, projectId = 'lumina') =>
  new SignJWT({})
    .setProtectedHeader({ alg: 'RS256' })
    .setSubject(uid)
    .setIssuer(`https://securetoken.google.com/${projectId}`)
    .setAudience(projectId)
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(privateKey);

const call = (token?: string, payload: object = body) =>
  POST(
    new Request('http://localhost/api/extract-tasks', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(payload),
    })
  );

beforeAll(async () => {
  process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID = 'lumina';
  const keys = await generateKeyPair('RS256');
  mockKey.current = keys.publicKey;
  privateKey = keys.privateKey;
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});
beforeEach(() => mockExtract.mockReset().mockResolvedValue([{ title: 'Logo' }]));

it('oturumu olan kullanıcıya görevleri döndürür', async () => {
  const response = await call(await createToken('u1'));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ tasks: [{ title: 'Logo' }] });
});

it('oturumsuz isteği reddeder', async () => {
  expect((await call()).status).toBe(401);
  expect((await call('sahte.token.degeri')).status).toBe(401);
  expect(mockExtract).not.toHaveBeenCalled();
});

it('başka bir Firebase projesinin oturumunu kabul etmez', async () => {
  expect((await call(await createToken('u1', 'baska-proje'))).status).toBe(401);
});

it('fazla uzun mesajı reddeder', async () => {
  const response = await call(await createToken('u2'), { ...body, message: 'a'.repeat(501) });
  expect(response.status).toBe(400);
});

it('dakikada 20 istekten sonrasını sınırlar', async () => {
  const token = await createToken('u3');
  for (let i = 0; i < 20; i++) await call(token);
  expect((await call(token)).status).toBe(429);
});
