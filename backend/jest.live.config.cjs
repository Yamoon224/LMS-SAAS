/**
 * Essais réels contre le fournisseur d'IA (OpenRouter, etc.) : jamais lancés par `pnpm test`.
 * Voir docs/ai-smoke-test.md. Nécessite AI_CONTENT_API_KEY dans l'environnement.
 */
module.exports = {
  displayName: "backend:ai-live",
  rootDir: ".",
  testEnvironment: "node",
  moduleFileExtensions: ["js", "json", "ts"],
  testRegex: ".*\.live-spec\.ts$",
  transform: {
    "^.+\.(t|j)s$": ["ts-jest", { tsconfig: "tsconfig.json" }],
  },
  transformIgnorePatterns: [],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@shared/(.*)$": "<rootDir>/src/shared/$1",
    "^@modules/(.*)$": "<rootDir>/src/modules/$1",
  },
  testTimeout: 240000,
};
