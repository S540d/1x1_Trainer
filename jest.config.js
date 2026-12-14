module.exports = {
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react',
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          isolatedModules: true,
        },
      },
    ],
    '^.+\\.jsx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react',
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
        },
      },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  testMatch: ['**/__tests__/**/*.ts?(x)', '**/?(*.)+(spec|test).ts?(x)'],
  collectCoverageFrom: [
    'hooks/**/*.{ts,tsx}',
    'utils/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/vendor/**',
  ],
  moduleNameMapper: {
    '^react-native$': 'react-native-web',
    '^expo-linear-gradient$': '<rootDir>/__mocks__/expo-linear-gradient.js',
    '^expo-font$': '<rootDir>/__mocks__/expo-font.js',
    '^expo-status-bar$': '<rootDir>/__mocks__/expo-status-bar.js',
    '^@expo-google-fonts/(.*)$': '<rootDir>/__mocks__/@expo-google-fonts.js',
    '^expo-audio$': '<rootDir>/__mocks__/expo-audio.js',
    '\\.(wav|mp3|m4a|ogg)$': '<rootDir>/__mocks__/fileMock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(expo-localization|expo-linear-gradient|expo-font|expo-status-bar|expo-audio|@expo-google-fonts|@react-native-async-storage/async-storage)/)',
  ],
  // Schutz vor Regression: auf dem gemessenen Stand minus kleinem Puffer.
  // Bei Verbesserungen nachziehen (Issue project-templates#113).
  coverageThreshold: {
    // #426 (2026-11-28): Ist 96.48 / 90.86 / 95.98 / 97.81, Schwellen mit ~1 Punkt Puffer
    global: {
      statements: 95,
      branches: 89,
      functions: 95,
      lines: 96,
    },
  },
};
