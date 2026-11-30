import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Static export with pre-sized, pre-compressed JPEG renders; next/image optimisation is unavailable for `output: "export"`.
      "@next/next/no-img-element": "off",
    },
  },
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "test-results/**", "playwright-report/**", "next-env.d.ts", "renders-raw/**", ".claude/**"],
  },
];

export default config;
