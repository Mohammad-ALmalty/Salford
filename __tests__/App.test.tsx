/**
 * @format
 */
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('@notifee/react-native', () => ({ __esModule: true, default: {}, AndroidImportance: { HIGH: 4 } }));
jest.mock('@react-native-firebase/auth', () => {
  const instance = { currentUser: null, onAuthStateChanged: (cb: (u: null) => void) => { cb(null); return () => {}; } };
  return { __esModule: true, default: () => instance };
});
jest.mock('@react-native-firebase/messaging', () => {
  const instance = {
    registerDeviceForRemoteMessages: async () => {}, requestPermission: async () => 0, onMessage: () => () => {},
  };
  return { __esModule: true, default: Object.assign(() => instance, { AuthorizationStatus: { AUTHORIZED: 1, PROVISIONAL: 2 } }) };
});
jest.mock('@react-native-google-signin/google-signin', () => ({ GoogleSignin: { configure: () => {} } }));
jest.mock('react-native-linear-gradient', () => 'LinearGradient');
jest.mock('react-native-video', () => 'Video');
jest.mock('react-native-youtube-iframe', () => 'YoutubePlayer');
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: async () => ({}) }));
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('socket.io-client', () => ({ io: () => ({ on: () => {}, off: () => {}, connect: () => {}, disconnect: () => {} }) }));
jest.mock('../src/api/config.api', () => ({ fetchConfigApi: async () => ({}), fetchCategoriesApi: async () => [] }));

const textOf = (tree: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(tree.toJSON());

test('shows the splash, then onboarding for a new visitor', async () => {
  jest.useFakeTimers();
  let tree!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(async () => { tree = ReactTestRenderer.create(<App />); });
  expect(textOf(tree)).not.toContain('Get Started');
  await ReactTestRenderer.act(async () => { await jest.advanceTimersByTimeAsync(2500); });
  expect(textOf(tree)).toContain('Get Started');
  await ReactTestRenderer.act(async () => tree.unmount());
  jest.useRealTimers();
});
