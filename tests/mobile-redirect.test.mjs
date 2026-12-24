import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANDROID_CANONICAL_APK_URL,
  createMobileRedirectHandler,
  DESKTOP_MOBILE_EN_URL,
  DESKTOP_MOBILE_ZH_URL,
  IOS_TESTFLIGHT_URL,
} from '../api/_mobile-redirect.mjs';

function createMockRes() {
  const headers = new Map();
  return {
    statusCode: 0,
    body: '',
    headers,
    setHeader(name, value) {
      headers.set(name.toLowerCase(), String(value));
    },
    end(chunk) {
      if (chunk !== undefined) this.body += String(chunk);
    },
  };
}

test('redirects iPhone and iPad Safari directly to TestFlight', async () => {
  const handler = createMobileRedirectHandler();
  for (const ua of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (iPad; CPU OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1',
  ]) {
    const res = createMockRes();
    await handler({ method: 'GET', url: '/m', headers: { 'user-agent': ua } }, res);
    assert.equal(res.statusCode, 302);
    assert.equal(res.headers.get('location'), IOS_TESTFLIGHT_URL);
    assert.equal(res.headers.get('cache-control'), 'private, no-store');
  }
});

test('redirects Android browsers to the resolved latest APK URL', async () => {
  const handler = createMobileRedirectHandler({
    fetchRelease: async () => ({
      version: '0.59.0',
      tag: 'v0.59.0',
      assets: {
        android: {
          url: 'https://ext-stats.chost.dev/dl/v0.59.0/codexhost-0.59.0-android.apk',
        },
      },
    }),
  });
  const res = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      },
    },
    res,
  );
  assert.equal(res.statusCode, 302);
  assert.equal(
    res.headers.get('location'),
    'https://ext-stats.chost.dev/dl/v0.59.0/codexhost-0.59.0-android.apk',
  );
});

test('falls back to canonical unversioned Android APK URL when release lookup fails', async () => {
  const handler = createMobileRedirectHandler({
    fetchRelease: async () => {
      throw new Error('upstream timeout');
    },
  });
  const res = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent': 'Mozilla/5.0 (Linux; Android 14) Chrome/130.0.0.0 Mobile Safari/537.36',
      },
    },
    res,
  );
  assert.equal(res.statusCode, 302);
  assert.equal(res.headers.get('location'), ANDROID_CANONICAL_APK_URL);
});

test('renders open-in-browser guide page inside WeChat for iOS and Android', async () => {
  const handler = createMobileRedirectHandler({
    fetchRelease: async () => ({
      version: '0.59.0',
      tag: 'v0.59.0',
      assets: {
        android: {
          url: 'https://ext-stats.chost.dev/dl/v0.59.0/codexhost-0.59.0-android.apk',
        },
      },
    }),
  });

  const iosRes = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 MicroMessenger/8.0.54',
        'accept-language': 'zh-CN,zh;q=0.9',
      },
    },
    iosRes,
  );
  assert.equal(iosRes.statusCode, 200);
  assert.match(iosRes.headers.get('content-type') || '', /text\/html/);
  assert.match(iosRes.body, /Safari/);
  assert.match(iosRes.body, new RegExp(IOS_TESTFLIGHT_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));

  const androidRes = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Mobile Safari/537.36 MicroMessenger/8.0.54',
        'accept-language': 'zh-CN,zh;q=0.9',
      },
    },
    androidRes,
  );
  assert.equal(androidRes.statusCode, 200);
  assert.match(androidRes.body, /codexhost-0\.59\.0-android\.apk/);
  assert.match(androidRes.body, /默认浏览器/);
});

test('redirects desktop browsers to the localized #mobile section and supports ?os= override', async () => {
  const handler = createMobileRedirectHandler();

  const zhDesktop = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
        'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
      },
    },
    zhDesktop,
  );
  assert.equal(zhDesktop.statusCode, 302);
  assert.equal(zhDesktop.headers.get('location'), DESKTOP_MOBILE_ZH_URL);

  const enDesktop = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m',
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
        'accept-language': 'en-US,en;q=0.9',
      },
    },
    enDesktop,
  );
  assert.equal(enDesktop.statusCode, 302);
  assert.equal(enDesktop.headers.get('location'), DESKTOP_MOBILE_EN_URL);

  const overrideIos = createMockRes();
  await handler(
    {
      method: 'GET',
      url: '/m?os=ios',
      headers: { 'user-agent': 'curl/8.7.1' },
    },
    overrideIos,
  );
  assert.equal(overrideIos.statusCode, 302);
  assert.equal(overrideIos.headers.get('location'), IOS_TESTFLIGHT_URL);
});
