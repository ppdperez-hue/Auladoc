import { test } from 'node:test';
import assert from 'node:assert/strict';
import { googleAuth } from './google-auth.mjs';
test('controlador con proveedor simulado, sesión acotada, cambio de cuenta, error y cierre', async () => {
  let notify,
    fail,
    locks = 0,
    off = 0;
  const seen = [],
    events = [];
  const sdk = {
    onIdTokenChanged: (_, cb, err) => {
      notify = cb;
      fail = err;
      return () => off++;
    },
    browserLocalPersistence: 'local',
    browserSessionPersistence: 'session',
    setPersistence: (_, kind) => events.push(kind),
    getRedirectResult: () => null,
    GoogleAuthProvider: class {
      setCustomParameters(p) {
        assert.equal(p.prompt, 'select_account');
      }
    },
    signInWithPopup: () => events.push('popup'),
    signInWithRedirect: () => events.push('redirect'),
    signOut: () => events.push('out'),
  };
  const controller = googleAuth({
    sdk,
    auth: {},
    onState: (s) => seen.push(s),
    lock: () => locks++,
  });
  await controller.initialize();
  await controller.login();
  notify({ uid: 'A' });
  notify({ uid: 'A' });
  assert.equal(locks, 2);
  notify({ uid: 'B' });
  assert.equal(locks, 3);
  fail();
  assert.equal(seen.at(-1).signedIn, false);
  assert.equal(locks, 4);
  await controller.login({ redirect: true });
  await controller.logout();
  controller.dispose();
  notify({ uid: 'extra' });
  controller.dispose();
  assert.equal(off, 1);
  assert.equal(seen.length, 4);
  assert.deepEqual(events, ['session', 'popup', 'redirect', 'out']);
  await assert.rejects(controller.login());
});
