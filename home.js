const TODAY_KEYS = {
  todos: "myaa-house-todos",
  expenses: "myaa-house-expenses",
};

function getList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function localDate(date = new Date()) {
  return date.toLocaleDateString("sv-SE");
}

function renderList(listId, countId, items, unit = "件") {
  const list = document.querySelector(listId);
  document.querySelector(countId).textContent = `${items.length}${unit}`;
  list.replaceChildren();

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "today-empty";
    empty.textContent = "いまはありません";
    list.append(empty);
    return;
  }

  items.slice(0, 3).forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    list.append(item);
  });
  if (items.length > 3) {
    const more = document.createElement("li");
    more.className = "today-more";
    more.textContent = `ほか${items.length - 3}件`;
    list.append(more);
  }
}

const today = localDate();
const todos = getList(TODAY_KEYS.todos);
const expenses = getList(TODAY_KEYS.expenses);

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
}).format(new Date());

renderList(
  "#today-todos",
  "#today-todo-count",
  todos.filter((item) => item.category === "today" && !item.completed).map((item) => item.text),
);

const currentMonth = today.slice(0, 7);
const currentExpenseTotal = expenses
  .filter((expense) => String(expense.date).startsWith(currentMonth))
  .reduce((total, expense) => total + Number(expense.amount || 0), 0);
document.querySelector("#home-expense-total").textContent = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
}).format(currentExpenseTotal);

function getStoredObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function setHomeCardText(selector, text, fallback) {
  document.querySelector(selector).textContent = text || fallback;
}

setHomeCardText(
  "#home-english-action",
  getStoredObject("myaa-house-english-study-v2").nextAction?.text,
  "まだ設定されていません",
);
setHomeCardText(
  "#home-music-action",
  getStoredObject("myaa-house-music-v1").nextAction?.text,
  "まだ設定されていません",
);
setHomeCardText(
  "#home-current-book",
  getList("myaa-house-books-current")[0]?.text,
  "まだ登録されていません",
);

const movies = getList("myaa-house-movies");
const moviePickKey = "myaa-house-home-movie-pick";
const savedMoviePick = getStoredObject(moviePickKey);
let moviePick = movies.find((movie) => movie.id === savedMoviePick.id && savedMoviePick.date === today);
if (!moviePick && movies.length) {
  moviePick = movies[Math.floor(Math.random() * movies.length)];
  localStorage.setItem(moviePickKey, JSON.stringify({ date: today, id: moviePick.id }));
}
setHomeCardText("#home-movie-pick", moviePick?.text, "見たい映画を登録してみよう");
