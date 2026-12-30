export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "orbs-docs-theme";

export const THEME_COLORS: Record<Theme, string> = { dark: "#121214", light: "#ffffff" };

/**
 * Runs before the page is drawn, so it never flashes in the wrong theme. The
 * reader's own choice comes first, then their system setting.
 */
export const THEME_INITIALIZER = `
(function () {
  var stored = null;
  try { stored = window.localStorage.getItem("${THEME_STORAGE_KEY}"); } catch (_) {}
  var isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = stored === "light" || stored === "dark" ? stored : isDark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
    meta.content = theme === "light" ? "${THEME_COLORS.light}" : "${THEME_COLORS.dark}";
  });
})();`;
