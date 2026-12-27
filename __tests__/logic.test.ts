import { cardErrors, formatCardNumber, formatExpiry, isCardNumberValid, isExpiryValid } from '../src/utils/card';
import { formatMinutes, getProgress, parseDuration } from '../src/services/course.service';
import { APP_CONFIG_DEFAULTS, mergeConfig } from '../src/config/appConfig';
import { APP_CONFIG_DEFAULTS as SERVER_DEFAULTS } from '../backend/src/config/appConfig.defaults';
import { getYoutubeId } from '../src/utils/media';

jest.mock('../src/api/client', () => ({ __esModule: true, default: {} }));

test('app and server share the same default content', () => {
  expect(APP_CONFIG_DEFAULTS).toEqual(SERVER_DEFAULTS);
});

test('mergeConfig keeps defaults for missing or invalid values', () => {
  const merged = mergeConfig(APP_CONFIG_DEFAULTS, { home: { heroBold: 'Hi', sectionLimit: 'x' }, onboarding: null, extra: 1 });
  expect(merged.home.heroBold).toBe('Hi');
  expect(merged.home.sectionLimit).toBe(10);
  expect(merged.onboarding).toHaveLength(4);
  expect(merged).not.toHaveProperty('extra');
  expect(mergeConfig(APP_CONFIG_DEFAULTS, null)).toEqual(APP_CONFIG_DEFAULTS);
});

test('card validation', () => {
  expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
  expect(isCardNumberValid('4242 4242 4242 4242')).toBe(true);
  expect(isCardNumberValid('4242 4242 4242 4241')).toBe(false);
  expect(formatExpiry('1230')).toBe('12/30');
  const now = new Date(2026, 11, 27);
  expect(isExpiryValid('12/26', now)).toBe(true);
  expect(isExpiryValid('11/26', now)).toBe(false);
  expect(isExpiryValid('13/30', now)).toBe(false);
  expect(Object.keys(cardErrors({ number: '', name: '', expiry: '', cvv: '' }))).toHaveLength(4);
});

test('course progress and durations', () => {
  const course = { sections: [{ id: 'a', week: '', title: '' }, { week: '', title: '' }] } as any;
  expect(getProgress(course, ['a'])).toBe(50);
  expect(getProgress(course, ['a', '1', 'removed-lesson'])).toBe(100);
  expect(getProgress({ sections: [] } as any, ['main'])).toBe(100);
  expect(parseDuration('12h 30m')).toBe(750);
  expect(parseDuration('2hr 45min')).toBe(165);
  expect(formatMinutes(165)).toBe('2hr 45min');
  expect(formatMinutes(0)).toBe('0min');
});

test('youtube links', () => {
  expect(getYoutubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
  expect(getYoutubeId('https://youtu.be/dQw4w9WgXcQ?t=3')).toBe('dQw4w9WgXcQ');
  expect(getYoutubeId('/uploads/a.mp4')).toBeNull();
});
