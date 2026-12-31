module.exports = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
  // The design system group comes first. Other stories keep their order.
  // Storybook 11 reads the sort order here, not from parameters in preview.js.
  storySorts: [
    {
      order: [
        'Design system',
        [
          'Start here',
          'Foundations',
          'Old vs new',
          'Components',
          'Migration map',
        ],
        '*',
      ],
    },
  ],
  addons: ['@storybook/addon-docs'],

  framework: {
    name: '@storybook/nextjs',
    options: {},
  },

  webpackFinal: async (config) => {
    config.resolve = {
      ...config.resolve,
      fallback: {
        ...(config.resolve || {}).fallback,
        fs: false,
        path: require.resolve('path-browserify'),
      },
    };

    return config;
  },

  staticDirs: ['../public'],

  env: (config) => ({
    ...config,
    STORYBOOK_IS_STORYBOOK: true,
  }),
};
