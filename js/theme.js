/* Theme: follows the system until the person chooses, then remembers. Loaded in <head> to avoid flashing. */
(() => {
  const root = document.documentElement;
  const KEY = "adt-theme";

  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const isDark = () =>
    root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;

  if (saved()) root.dataset.theme = saved();

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("[data-theme-toggle]");

    const paint = () => {
      button.querySelector(".material-symbols-outlined").textContent = isDark() ? "light_mode" : "dark_mode";
      button.setAttribute("aria-label", isDark() ? "Use light mode" : "Use dark mode");
    };

    button.addEventListener("click", () => {
      root.dataset.theme = isDark() ? "light" : "dark";
      try { localStorage.setItem(KEY, root.dataset.theme); } catch {}
    });

    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paint);
    paint();
  });
})();
