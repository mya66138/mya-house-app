const navToggle = document.querySelector(".nav-toggle");
const appNav = document.querySelector("#app-nav");
const mobileNavQuery = window.matchMedia("(max-width: 440px)");
const menuOrder = [
  "home.html",
  "todo.html",
  "habits.html",
  "history.html",
  "english.html",
  "music.html",
  "media.html",
  "movies.html",
  "expenses.html",
  "assets.html",
  "backup.html",
];
const menuLabels = {
  "media.html": "読書",
  "movies.html": "映画",
};

function sortMenuLinks() {
  const links = [...appNav.querySelectorAll("a")];
  const linksByPath = new Map(links.map((link) => [link.getAttribute("href"), link]));
  const sortedLinks = menuOrder.map((path) => linksByPath.get(path)).filter(Boolean);
  const remainingLinks = links.filter((link) => !sortedLinks.includes(link));
  appNav.append(...sortedLinks, ...remainingLinks);
  links.forEach((link) => {
    const label = menuLabels[link.getAttribute("href")];
    if (label) link.textContent = label;
  });
}

sortMenuLinks();

function setMenuOpen(isOpen) {
  navToggle.setAttribute("aria-expanded", String(isOpen));
  appNav.hidden = !isOpen;
  navToggle.textContent = isOpen ? "✕ メニューを閉じる" : "☰ メニュー";
}

function syncMenuForScreen() {
  if (mobileNavQuery.matches) {
    setMenuOpen(false);
  } else {
    appNav.hidden = false;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.textContent = "☰ メニュー";
  }
}

navToggle.addEventListener("click", () => {
  setMenuOpen(navToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileNavQuery.matches) {
    setMenuOpen(false);
    navToggle.focus();
  }
});

mobileNavQuery.addEventListener("change", syncMenuForScreen);
syncMenuForScreen();
