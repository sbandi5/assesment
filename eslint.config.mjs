import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const config = [
  { ignores: ["dist/**", ".next/**", ".wrangler/**", "node_modules/**"] },
  ...nextVitals,
  ...nextTypeScript,
  prettier,
];

export default config;
