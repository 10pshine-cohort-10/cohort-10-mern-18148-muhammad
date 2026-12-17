import axios, {
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

// axios.create() copies the defaults, so a fake adapter set first is used by both instances.
const adapter = jest.fn<ReturnType<AxiosAdapter>, Parameters<AxiosAdapter>>();
const ok = (config: InternalAxiosRequestConfig, data: unknown): AxiosResponse => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});
const fail = (config: InternalAxiosRequestConfig, status: number) =>
  Promise.reject(Object.assign(new Error('fail'), { config, response: { status, data: {} } }));

let client: (typeof import('../api/client'))['default'];
let tokens: typeof import('../api/tokenStore');

beforeEach(async () => {
  jest.resetModules();
  axios.defaults.adapter = adapter;
  jest.doMock('axios', () => axios);
  client = (await import('../api/client')).default;
  tokens = await import('../api/tokenStore');
});

describe('api client', () => {
  it('refreshes once after a 401 and retries with the new token', async () => {
    tokens.setAccessToken('old');
    adapter.mockImplementation(async (config) => {
      if (config.url === '/auth/refresh') return ok(config, { data: { accessToken: 'new' } });
      if (config.headers.Authorization === 'Bearer new') return ok(config, 'done');
      return fail(config, 401);
    });

    const responses = await Promise.all([client.get('/a'), client.get('/b')]);

    expect(responses.map((r) => r.data)).toEqual(['done', 'done']);
    expect(adapter.mock.calls.filter(([c]) => c.url === '/auth/refresh')).toHaveLength(1);
  });

  it('ends the session when the refresh is refused', async () => {
    const expired = jest.fn();
    tokens.onSessionExpired(expired);
    adapter.mockImplementation((config) => fail(config, 401));

    await expect(client.get('/a')).rejects.toThrow();

    expect(expired).toHaveBeenCalledTimes(1);
    expect(tokens.getAccessToken()).toBeNull();
  });

  it('calls the documented endpoints', async () => {
    adapter.mockImplementation(async (config) =>
      ok(config, { data: { user: {}, accessToken: 't' } })
    );
    const auth = await import('../api/auth.api');
    const notes = await import('../api/notes.api');
    const users = await import('../api/users.api');

    await auth.signup({ name: 'a', email: 'b', password: 'c' });
    await auth.login({ email: 'b', password: 'c' });
    await auth.me();
    await auth.logout();
    await notes.getNotes();
    await notes.getNote(1);
    await notes.createNote({ title: 't', content: '' });
    await notes.updateNote(1, { title: 't', content: '' });
    await notes.deleteNote(1);
    await users.getStats();
    await users.updateProfile({ name: 'a' });

    expect(adapter.mock.calls.map(([c]) => `${c.method} ${c.url}`)).toEqual([
      'post /auth/signup',
      'post /auth/login',
      'get /auth/me',
      'post /auth/logout',
      'get /notes',
      'get /notes/1',
      'post /notes',
      'put /notes/1',
      'delete /notes/1',
      'get /users/me/stats',
      'put /users/me',
    ]);
  });
});
