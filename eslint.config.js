import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default [
  ...compat.extends("expo", "prettier"),
  {
    plugins: {
      prettier: (await import("eslint-plugin-prettier")).default,
    },
    ignores: ["/dist/*", "rootStore.example.ts", "nativewind-env.d.ts"],
    rules: {
      "prettier/prettier": "error",
      "import/first": "off",
    },
  },
];
