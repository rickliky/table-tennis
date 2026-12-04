const { test, expect } = require('@playwright/test');
const { createHash } = require('node:crypto');
const { createServer } = require('node:http');

const API_BASE = 'https://little-kings-api.little-kings.workers.dev';
const future = () => Date.now() + 24 * 60 * 60 * 1000;
const tokenFor = role => `${Buffer.from(JSON.stringify({ role, expires: future() })).toString('base64')}.test-signature`;
const emptyData = players => ({
  ok: true,
  club: null,
  clubs: [],
  players,
  matches: [],
  externalOpponents: [],
  tournaments: [],
  tournamentMatches: [],
  tournamentProgress: [],
  rubbers: [],
  sessionFeedback: [],
  matchFeedback: [],
  sessions: [],
  importBatches: []
});

async function installApiMock(page, memberData = emptyData([{ playerId: 'LK-0001', displayName: 'Active player', status: 'ST-001' }])) {
  const requests = [];
  await page.route(`${API_BASE}/api/**`, async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const authorization = request.headers().authorization || '';
    let role = '';
    try { role = JSON.parse(Buffer.from(authorization.replace(/^Bearer\s+/i, '').split('.')[0], 'base64').toString()).role; } catch {}
    requests.push({ path, authorization, role });

    const respond = (status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (path === '/api/login') {
      const body = request.postDataJSON();
      if (body.password !== `${body.role}-password`) return respond(401, { ok: false, error: 'Invalid credentials' });
      return respond(200, { ok: true, role: body.role, token: tokenFor(body.role) });
    }
    if (path === '/api/session') {
      if (!authorization || authorization.includes('stale')) return respond(401, { ok: false, error: 'Invalid session' });
      return respond(200, { ok: true, role, expires: future() });
    }
    if (path === '/api/public-data') {
      if (!authorization) return respond(401, { ok: false, error: 'Authentication required' });
      return respond(200, memberData);
    }
    if (path === '/api/admin-data') {
      if (!['admin', 'approver'].includes(role)) return respond(role ? 403 : 401, { ok: false, error: 'Admin or Approver role required' });
      return respond(200, emptyData([
        { playerId: 'LK-0001', displayName: 'Active player', status: 'ST-001' },
        { playerId: 'LK-0002', displayName: 'Inactive player', status: 'ST-002' }
      ]));
    }
    if (path === '/api/pending') {
      if (!['admin', 'approver'].includes(role)) return respond(role ? 403 : 401, { ok: false, error: 'Admin or Approver role required' });
      return respond(200, { ok: true, changes: [] });
    }
    return respond(404, { ok: false, error: 'Not found' });
  });
  return requests;
}

test('member data waits for login, uses bearer auth, and restores a validated session', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const requests = await installApiMock(page);

  await page.goto('/index.html');
  await expect(page.locator('#site-password-gate')).toBeVisible();
  expect(requests.some(request => request.path === '/api/public-data')).toBe(false);

  await page.locator('#site-password').fill('site-password');
  await page.locator('#site-password-form button[type=submit]').click();
  await expect(page.locator('#site-password-gate')).toHaveCount(0);
  await expect.poll(() => requests.filter(request => request.path === '/api/public-data').length).toBe(1);
  expect(requests.find(request => request.path === '/api/public-data').authorization).toMatch(/^Bearer /);

  requests.length = 0;
  await page.reload();
  await expect(page.locator('body')).not.toHaveClass(/access-locked/);
  await expect.poll(() => requests.filter(request => request.path === '/api/public-data').length).toBe(1);
  expect(requests.map(request => request.path).slice(0, 2)).toEqual(['/api/session', '/api/public-data']);
  expect(pageErrors).toEqual([]);
});

test('a stale member session returns to the gate without requesting data', async ({ page }) => {
  const requests = await installApiMock(page);
  await page.addInitScript(() => {
    localStorage.setItem('lk-site-session', 'stale.token');
    localStorage.setItem('lk-internal-access-until', String(Date.now() + 86_400_000));
  });
  await page.goto('/index.html');
  await expect(page.locator('#site-password-gate')).toBeVisible();
  expect(requests.map(request => request.path)).toEqual(['/api/session']);
  await expect(page.locator('body')).toHaveClass(/access-locked/);
});

test('every data-backed public route stays behind the gate and loads only with a validated session', async ({ page }) => {
  const routes = [
    '/index.html',
    '/player.html?id=LK-0001',
    '/insights.html',
    '/tournament.html',
    '/player-profile-supplements.html'
  ];
  const pageErrors = [];
  const optionalAssets = [];
  await page.setViewportSize({ width: 320, height: 900 });
  page.on('pageerror', error => pageErrors.push(`${page.url()}: ${error.message}`));
  page.on('request', request => {
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com|googletagmanager\.com|chart\.umd|api\.qrserver\.com/.test(request.url())) optionalAssets.push(request.url());
  });
  const requests = await installApiMock(page);

  await page.goto('/index.html');
  for (const route of routes) {
    await page.evaluate(() => localStorage.clear());
    requests.length = 0;
    await page.goto(route);
    await expect(page.locator('#site-password-gate')).toBeVisible();
    expect(requests.some(request => request.path === '/api/public-data'), `${route} requested data before login`).toBe(false);
    expect(optionalAssets, `${route} requested optional assets before login`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), route).toBe(0);
  }

  await page.evaluate(token => {
    localStorage.setItem('lk-site-session', token);
    localStorage.setItem('lk-internal-access-until', String(Date.now() + 86_400_000));
  }, tokenFor('site'));
  for (const route of routes) {
    requests.length = 0;
    await page.goto(route);
    await expect(page.locator('body')).not.toHaveClass(/access-locked/);
    await expect.poll(() => requests.filter(request => request.path === '/api/public-data').length, { message: `${route} did not load authenticated data` }).toBe(1);
    expect(requests.find(request => request.path === '/api/public-data').authorization).toMatch(/^Bearer /);
  }
  expect(pageErrors).toEqual([]);
});

test('ordinary member data revalidates across same-tab pages and stays unreadable without the session', async ({ page }) => {
  const calls = [];
  let version = 'first', valid = true;
  const hash = text => createHash('sha256').update(text).digest('hex');
  const tagFor = (version, bearer) => `W/"lk-club-v1-prod-${hash(bearer).slice(0, 32)}-${hash(version).slice(0, 40)}"`;
  const cacheKey = 'lk-member-data-v1-prod';
  const server = createServer((request, response) => {
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, If-None-Match');
    if (request.method === 'OPTIONS') { response.writeHead(204).end(); return; }
    const token = request.headers.authorization;
    const prior = request.headers['if-none-match'];
    const tag = tagFor(version, token);
    const status = !valid ? 401 : prior === tag ? 304 : 200;
    calls.push({ token, prior, status });
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Access-Control-Expose-Headers', 'ETag');
    if (status !== 401) response.setHeader('ETag', tag);
    response.setHeader('Content-Type', 'application/json');
    response.writeHead(status).end(status === 304 ? undefined : JSON.stringify({
      ...emptyData([{ playerId: 'LK-0003', displayName: version, status: 'ST-001' }]),
      ok: status === 200
    }));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const api = `http://127.0.0.1:${server.address().port}`;
    const load = async (path, token) => {
      await page.goto(`/build-info.json?view=${path}`);
      await page.evaluate(({ api, token }) => {
        window.LK_API_BASE = api;
        localStorage.setItem('lk-site-session', token);
      }, { api, token });
      await page.addScriptTag({ url: '/data-client.js' });
      return page.evaluate(async () => {
        try { return (await window.LKData.loadPublicData()).players[0].displayName; }
        catch (error) { return error.status; }
      });
    };
    expect(await load('home', 'one')).toBe('first');
    const stored = await page.evaluate(key => sessionStorage.getItem(key), cacheKey);
    expect(stored).toContain('"data":');
    expect(stored).not.toContain('LK-0003');
    expect(stored).not.toContain('displayName');
    expect(await load('player', 'one')).toBe('first');
    await page.evaluate(key => {
      const entry = JSON.parse(sessionStorage.getItem(key));
      entry.data = 'AAAA';
      sessionStorage.setItem(key, JSON.stringify(entry));
    }, cacheKey);
    expect(await load('damaged-cache', 'one')).toBe('first');
    version = 'second';
    expect(await load('insights', 'one')).toBe('second');
    expect(await load('other-account', 'two')).toBe('second');
    valid = false;
    expect(await load('expired', 'two')).toBe(401);
    expect(await page.evaluate(key => sessionStorage.getItem(key), cacheKey)).toBeNull();
    expect(calls).toEqual([
      { token: 'Bearer one', prior: undefined, status: 200 },
      { token: 'Bearer one', prior: tagFor('first', 'Bearer one'), status: 304 },
      { token: 'Bearer one', prior: tagFor('first', 'Bearer one'), status: 304 },
      { token: 'Bearer one', prior: undefined, status: 200 },
      { token: 'Bearer one', prior: tagFor('first', 'Bearer one'), status: 200 },
      { token: 'Bearer two', prior: tagFor('second', 'Bearer one'), status: 200 },
      { token: 'Bearer two', prior: tagFor('second', 'Bearer two'), status: 401 }
    ]);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});

test('member portraits use lazy thumbnails, preserve an eager profile portrait, and fall back safely', async ({ page }) => {
  const [first, second] = ['LK-0003', 'LK-0005'].map((playerId, i) => ({
    playerId, displayName: `Fixture ${i + 1}`, englishName: `Fixture ${i + 1}`, schoolLevel: 'SL-001', status: 'ST-001'
  }));
  const data = emptyData([first, second]);
  data.matches = [{
    matchId: 'LKM-FIXTURE', matchDate: '2026-11-08', event: 'Club Training', player1Id: first.playerId,
    player2Id: second.playerId, winnerId: first.playerId, player1Sets: 3, player2Sets: 2
  }];
  const portraits = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (/\/img\/(portraits\/|LK-|NoProfilePic)/.test(path)) portraits.push(path);
  });
  await installApiMock(page, data);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html');
  await page.locator('#site-password').fill('site-password');
  await page.locator('#site-password-form button[type=submit]').click();
  const card = page.locator('.player-card[href$="LK-0003"]');
  const icon = card.locator('img');
  await expect(icon).toHaveAttribute('loading', 'lazy');
  await expect(icon).toHaveAttribute('src', 'img/portraits/160/LK-0003.webp');
  await card.scrollIntoViewIfNeeded();
  await expect.poll(() => icon.evaluate(image => image.naturalWidth)).toBe(160);
  expect(portraits.every(path => path.endsWith('.webp'))).toBe(true);

  await card.click();
  const hero = page.locator('#profile-portrait img');
  await expect(hero).toHaveAttribute('loading', 'eager');
  await expect.poll(() => hero.evaluate(image => image.naturalWidth)).toBe(480);
  await page.route('**/img/portraits/480/LK-0003.webp', route => route.abort());
  await page.reload();
  await expect(hero).toHaveAttribute('src', 'img/LK-0003.jpg');
  await page.route('**/img/LK-0003.jpg', route => route.abort());
  await page.reload();
  await expect(hero).toHaveAttribute('src', 'img/portraits/480/NoProfilePic.webp');
  await expect.poll(() => hero.evaluate(image => image.naturalWidth)).toBe(480);
});

test('Admin can edit, Approver is review-only, and sign-out clears the session', async ({ page }) => {
  const requests = await installApiMock(page);
  await page.goto('/admin.html');
  await expect(page.locator('.admin-auth-screen h1')).toContainText('ログイン');

  await page.locator('input[type=password]').fill('admin-password');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.admin-role-badge')).toContainText('Admin');
  await expect(page.locator('.admin-tab')).toHaveCount(9);
  expect(requests.find(request => request.path === '/api/admin-data').role).toBe('admin');

  await page.getByRole('button', { name: /SIGN OUT/ }).click();
  await expect(page.locator('.admin-auth-screen')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('lk-admin-session'))).toBeNull();

  await page.locator('select[name=role]').selectOption('approver');
  await page.locator('input[type=password]').fill('approver-password');
  await page.locator('button[type=submit]').click();
  await expect(page.locator('.admin-role-badge')).toContainText('Approver');
  await expect(page.locator('.admin-tab')).toHaveCount(1);
  await expect(page.locator('.admin-tab')).toContainText('REVIEW');
  expect(requests.filter(request => request.path === '/api/pending').at(-1).role).toBe('approver');
});

test('member and maintenance gates fit supported viewports', async ({ page }) => {
  await installApiMock(page);
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    await expect(page.locator('#site-password-gate')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(await page.locator('#site-password-form button[type=submit]').evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);

    await page.goto('/admin.html');
    await expect(page.locator('.admin-auth-screen')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(await page.locator('button[type=submit]').evaluate(element => element.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  }
});
