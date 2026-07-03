// Compatibility shim for ESLint v10: convert legacy .eslintrc.* to flat config
// using FlatCompat when available. If FlatCompat isn't installed, export
// an empty config to avoid breaking the CLI; developers should install
// @eslint/eslintrc if they want full compatibility.
try {
  const { FlatCompat } = require('@eslint/eslintrc');
  const compat = new FlatCompat({ baseDirectory: __dirname });
  // Load legacy config and convert to flat config array
  const legacy = require('./.eslintrc.js');
  module.exports = compat.extendFlatConfig(legacy);
} catch (err) {
  // Graceful fallback: export the legacy config object if possible,
  // else export an empty config so ESLint still starts.
  try {
    module.exports = require('./.eslintrc.js');
  } catch (e) {
    module.exports = {};
  }
}
