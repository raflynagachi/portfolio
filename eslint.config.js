import js from "@eslint/js";
import react from "@eslint-react/eslint-plugin";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["build", "Server", "node_modules", ".claude"] },
  js.configs.recommended,
  hooks.configs.flat.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    ...react.configs.recommended,
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
  },
];
