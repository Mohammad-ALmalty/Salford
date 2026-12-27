module.exports = {
  preset: '@react-native/jest-preset',
  testPathIgnorePatterns: ['/node_modules/', '/backend/', '/admin-dashboard/', '/legacy/', '/__mocks__/'],
  transformIgnorePatterns: ['node_modules/(?!(@react-native|react-native|@react-navigation|react-native-.*)/)'],
  moduleNameMapper: {
    '\\.svg$': '<rootDir>/__tests__/__mocks__/svg.js',
    '\\.(mp4|ttf)$': '<rootDir>/__tests__/__mocks__/file.js',
  },
};
