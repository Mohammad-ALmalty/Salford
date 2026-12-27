/**
 * اختبار شامل للـ API على قاعدة بيانات مؤقتة في الذاكرة (لا يلمس بياناتك):
 *   npm test
 */
import assert from 'assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';

const PORT = process.env.TEST_PORT || '3901';
const BASE = `http://127.0.0.1:${PORT}/api`;

const call = async (method: string, path: string, body?: unknown) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: res.status, body: (await res.json()) as any };
};

const plan = { id: 'pro', title: 'Pro Plan', description: 'd', price: '$19.99', period: 'Monthly', features: ['a'] };
const courseData = (extra: object) => ({
  title: 'Course', author: 'Ann', price: 50, image: 'local:man', category: 'Design', description: 'd',
  lessonsCount: 2, chaptersCount: 1, duration: '1h', videoUrl: 'local:videos1', ...extra
});

const main = async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri('test');
  process.env.PORT = PORT;
  delete process.env.ADMIN_EMAILS;
  delete process.env.REQUIRE_AUTH;
  await import('../server');
  await (await import('mongoose')).default.connection.asPromise();
  let count = 0;
  const check = (name: string, fn: () => void) => { fn(); count++; console.log('  ok', name); };

  // ─ config
  const defaults = (await call('GET', '/config')).body.data;
  check('config returns defaults', () => assert.equal(defaults.brand.name, 'SALFORD'));
  const changed = await call('PUT', '/config', { ...defaults, home: { ...defaults.home, heroBold: 'New' }, junk: 1 });
  const reread = (await call('GET', '/config')).body.data;
  check('config saves and drops unknown keys', () => {
    assert.equal(changed.status, 200);
    assert.equal(reread.home.heroBold, 'New');
    assert.equal(reread.junk, undefined);
  });
  const bad = await call('PUT', '/config', { ...defaults, colors: { ...defaults.colors, primary: 'red' } });
  check('config rejects invalid color', () => assert.equal(bad.status, 400));

  // ─ courses & categories
  const paid = (await call('POST', '/courses', courseData({ title: 'Paid', plans: [plan], sections: [{ id: 'l1', title: 'One' }] }))).body.data;
  const free = (await call('POST', '/courses', courseData({ title: 'Free', isFree: true, price: 0 }))).body.data;
  await call('POST', '/courses', courseData({ title: 'Hidden', status: 'Draft' }));
  const visible = (await call('GET', '/courses')).body.data;
  const all = (await call('GET', '/courses?all=true')).body.data;
  check('drafts are hidden from the app only', () => { assert.equal(visible.length, 2); assert.equal(all.length, 3); });
  const cat = (await call('POST', '/categories', { name: 'Design', emoji: '🎨' })).body.data;
  const dup = await call('POST', '/categories', { name: 'Design' });
  await call('PATCH', `/categories/${cat._id}`, { name: 'UI & UX' });
  const moved = (await call('GET', `/courses/${paid._id}`)).body.data;
  check('category rename moves its courses', () => { assert.equal(dup.status, 409); assert.equal(moved.category, 'ui & ux'); });
  const badId = await call('GET', '/courses/nope');
  check('unknown course is 404', () => assert.equal(badId.status, 404));

  // ─ users & purchase
  const uid = 'u1';
  const syncs = await Promise.all([1, 2, 3].map(() => call('POST', '/users/sync', { firebaseUid: uid, email: 'A@x.com', displayName: 'Ali' })));
  const users = (await call('GET', '/users')).body.data;
  check('concurrent sync creates one user', () => { assert.ok(syncs.every(s => s.status === 200)); assert.equal(users.length, 1); });
  const sneaky = await call('POST', '/users/enroll', { firebaseUid: uid, courseId: paid._id });
  check('paid course cannot be enrolled for free', () => assert.equal(sneaky.status, 402));
  const enrolled = await call('POST', '/users/enroll', { firebaseUid: uid, courseId: free._id });
  check('free course enrolls', () => assert.deepEqual(enrolled.body.data.purchasedCourses, [free._id]));
  const locked = await call('POST', '/users/progress', { firebaseUid: uid, courseId: paid._id, lessonId: 'l1' });
  check('progress requires enrollment', () => assert.equal(locked.status, 403));
  const order = await call('POST', '/orders', { firebaseUid: uid, courseId: paid._id, planId: 'pro', paymentMethod: 'Visa', amount: 0.01 });
  const again = await call('POST', '/orders', { firebaseUid: uid, courseId: paid._id, planId: 'pro', paymentMethod: 'Visa' });
  const orders = (await call('GET', `/orders/user/${uid}`)).body.data;
  check('order price comes from the server and is not duplicated', () => {
    assert.equal(order.status, 201);
    assert.equal(order.body.data.amount, 19.99);
    assert.equal(again.status, 200);
    assert.equal(orders.length, 1);
  });
  await call('POST', '/users/progress', { firebaseUid: uid, courseId: paid._id, lessonId: 'l1' });
  const off = await call('POST', '/users/progress', { firebaseUid: uid, courseId: paid._id, lessonId: 'l1', completed: false });
  const on = await call('POST', '/users/progress', { firebaseUid: uid, courseId: paid._id, lessonId: 'l1' });
  check('progress toggles', () => {
    assert.deepEqual(off.body.data[0].completedLessons, []);
    assert.deepEqual(on.body.data[0].completedLessons, ['l1']);
  });
  const mark1 = await call('POST', '/users/toggle-bookmark', { firebaseUid: uid, courseId: free._id });
  const mark2 = await call('POST', '/users/toggle-bookmark', { firebaseUid: uid, courseId: free._id });
  check('bookmark toggles', () => { assert.equal(mark1.body.data.length, 1); assert.equal(mark2.body.data.length, 0); });
  const profile = await call('POST', '/users/profile', { firebaseUid: uid, phone: '123', plan: 'Hacked' });
  check('profile cannot change plan', () => { assert.equal(profile.body.data.phone, '123'); assert.equal(profile.body.data.plan, 'Pro Plan'); });

  // ─ notifications
  const note = (await call('POST', '/notifications', { title: 't', message: 'm' })).body.data;
  await call('POST', '/notifications', { title: 'p', message: 'private', isGeneral: false, targetUserId: 'other' });
  const inbox = (await call('GET', `/notifications?userId=${uid}`)).body.data;
  const read = await call('POST', '/users/read-notifications', { firebaseUid: uid, ids: [note._id] });
  check('notifications are private and can be read', () => { assert.equal(inbox.length, 1); assert.deepEqual(read.body.data, [note._id]); });

  // ─ schedule
  const slot = (await call('POST', '/schedules', { firebaseUid: uid, courseId: paid._id, title: 'Paid', date: new Date().toISOString() })).body.data;
  const done = await call('PATCH', `/schedules/${slot._id}/status`, { completed: true });
  check('schedule item can be added and completed', () => assert.equal(done.body.data.completed, true));

  // ─ stats
  const stats = (await call('GET', '/users/stats')).body.data;
  check('stats come from the database', () => {
    assert.equal(stats.totalRevenue, 19.99);
    assert.equal(stats.totalCourses, 2);
    assert.equal(stats.unpublishedCourses, 1);
    assert.equal(stats.monthlyRevenue[5].revenue, 19.99);
  });

  // ─ frozen & protection
  await call('PATCH', `/users/${uid}`, { profileStatus: 'frozen' });
  const other = (await call('POST', '/courses', courseData({ title: 'Other', plans: [plan] }))).body.data;
  const frozen = await call('POST', '/orders', { firebaseUid: uid, courseId: other._id, paymentMethod: 'Visa' });
  check('frozen user cannot buy', () => assert.equal(frozen.status, 403));

  const upload = async (type: string) => {
    const form = new FormData();
    form.append('file', new Blob(['x'], { type }), 'a.html');
    return fetch(`${BASE}/uploads`, { method: 'POST', body: form });
  };
  const html = await upload('text/html');
  check('upload rejects html', () => assert.equal(html.status, 400));

  process.env.ADMIN_EMAILS = 'admin@x.com';
  process.env.REQUIRE_AUTH = 'true';
  const closed = await Promise.all([
    call('PUT', '/config', defaults), call('GET', '/users'), call('DELETE', `/courses/${paid._id}`),
    call('GET', '/orders'), call('POST', '/chats', { chatId: uid, senderType: 'admin', text: 'x' })
  ]);
  const self = await call('POST', '/users/sync', { firebaseUid: uid });
  const slotDelete = await call('DELETE', `/schedules/${slot._id}`);
  const publicRead = await call('GET', '/courses');
  check('protection blocks anonymous writes when enabled', () => {
    assert.deepEqual(closed.map(r => r.status), [403, 403, 403, 403, 403]);
    assert.equal(self.status, 401);
    assert.equal(slotDelete.status, 401);
    assert.equal(publicRead.status, 200);
  });

  console.log(`\n${count} checks passed`);
  await mongo.stop();
  process.exit(0);
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
