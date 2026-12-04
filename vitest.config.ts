import { configDefaults, defineConfig } from "vitest/config";

// Helper working copies (git worktrees under .claude/) are not part of this project's tests.
export default defineConfig({
  test: { exclude: [...configDefaults.exclude, ".claude/**"] },
});
