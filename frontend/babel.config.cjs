// Used by Jest only (Vite does not read this file).

/** Jest has no `import.meta`, so `import.meta.env.X` becomes `process.env.X`. */
const importMetaEnv = ({ types: t }) => ({
  visitor: {
    MetaProperty(path) {
      const env = t.memberExpression(t.identifier('process'), t.identifier('env'));
      path.replaceWith(t.objectExpression([t.objectProperty(t.identifier('env'), env)]));
    },
  },
});

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
    '@babel/preset-typescript', // strips the types; the types themselves are checked by `tsc -b`
  ],
  plugins: [importMetaEnv],
};
