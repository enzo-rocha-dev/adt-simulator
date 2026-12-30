/* Fills the page with the data from config.js. */
(() => {
  const config = window.CONFIG;

  // An empty value removes the element (or the [data-optional] block around it)
  const remove = (el) => (el.closest("[data-optional]") || el).remove();

  // Logo next to the name, only if the project has one
  const title = document.querySelector(".header-title");
  if (config.logo && title && !title.querySelector(".header-logo")) {
    const logo = Object.assign(document.createElement("img"), { className: "header-logo", src: config.logo, alt: "" });
    title.prepend(logo);
  }

  document.querySelectorAll("[data-text]").forEach((el) => {
    const value = config[el.dataset.text];
    if (value) el.textContent = value.replace(/^https:\/\/(www\.)?/, "");
    else remove(el);
  });
  document.querySelectorAll("[data-link]").forEach((el) => {
    const value = config[el.dataset.link];
    if (value) el.href = value;
    else remove(el);
  });
})();
