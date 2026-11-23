const ENGLISH_STUDY_KEY = "myaa-house-english-study-v2";

function blankStudyData() {
  return { shortGoal: "", longGoal: "", nextAction: null, actions: [], records: [] };
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function localDate() {
  return new Date().toLocaleDateString("sv-SE");
}

function loadStudyData() {
  try {
    const saved = JSON.parse(localStorage.getItem(ENGLISH_STUDY_KEY));
    if (!saved || typeof saved !== "object") return blankStudyData();
    return {
      shortGoal: typeof saved.shortGoal === "string" ? saved.shortGoal : "",
      longGoal: typeof saved.longGoal === "string" ? saved.longGoal : "",
      nextAction: saved.nextAction && typeof saved.nextAction.text === "string" ? saved.nextAction : null,
      actions: Array.isArray(saved.actions) ? saved.actions.filter((item) => item && typeof item.text === "string") : [],
      records: Array.isArray(saved.records) ? saved.records.filter((item) => item && typeof item.text === "string") : [],
    };
  } catch {
    return blankStudyData();
  }
}

let studyData = loadStudyData();

function saveStudyData() {
  localStorage.setItem(ENGLISH_STUDY_KEY, JSON.stringify(studyData));
}

function addRecord(text, type) {
  studyData.records.push({ id: makeId(), text, type, date: localDate(), completedAt: new Date().toISOString() });
}

function formatDate(record) {
  const date = new Date(record.completedAt || `${record.date}T12:00:00`);
  return new Intl.DateTimeFormat("ja-JP", { year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).format(date);
}

function renderGoals() {
  document.querySelector("#short-goal-input").value = studyData.shortGoal;
  document.querySelector("#long-goal-input").value = studyData.longGoal;
  document.querySelector("#complete-short-goal").disabled = !studyData.shortGoal;
  document.querySelector("#complete-long-goal").disabled = !studyData.longGoal;
}

function renderActions() {
  const list = document.querySelector("#action-list");
  list.replaceChildren();
  studyData.actions.forEach((action) => {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = action.text;
    const controls = document.createElement("div");
    controls.className = "item-actions";

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "item-action move-button";
    nextButton.textContent = "次にやる";
    nextButton.addEventListener("click", () => {
      if (studyData.nextAction) studyData.actions.unshift(studyData.nextAction);
      studyData.nextAction = action;
      studyData.actions = studyData.actions.filter((item) => item.id !== action.id);
      saveStudyData();
      renderActions();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "item-action delete-button";
    deleteButton.textContent = "消す";
    deleteButton.addEventListener("click", () => {
      if (!window.confirm(`「${action.text}」を削除しますか？`)) return;
      studyData.actions = studyData.actions.filter((item) => item.id !== action.id);
      saveStudyData();
      renderActions();
    });
    controls.append(nextButton, deleteButton);
    item.append(text, controls);
    list.append(item);
  });

  document.querySelector("#action-empty").hidden = studyData.actions.length > 0;
  document.querySelector("#next-action-text").textContent = studyData.nextAction
    ? studyData.nextAction.text
    : "アクションリストから「次にやる」を選んで設定しよう。";
  document.querySelector("#complete-next-action").disabled = !studyData.nextAction;
}

function renderHistory() {
  const list = document.querySelector("#english-history-list");
  const records = studyData.records.slice().sort((a, b) => String(b.completedAt || b.date).localeCompare(String(a.completedAt || a.date)));
  list.replaceChildren();
  records.forEach((record) => {
    const isGoal = record.type === "short-goal" || record.type === "long-goal";
    const item = document.createElement("li");
    item.className = isGoal ? "goal-record" : "action-record";
    const label = document.createElement("span");
    label.className = "english-record-label";
    label.textContent = record.type === "short-goal" ? "短期目標を達成" : record.type === "long-goal" ? "中長期目標を達成" : "アクションを達成";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = record.text;
    const date = document.createElement("small");
    date.textContent = formatDate(record);
    details.append(title, date);
    item.append(label, details);
    list.append(item);
  });
  document.querySelector("#english-history-empty").hidden = records.length > 0;
}

function renderAll() {
  renderGoals();
  renderActions();
  renderHistory();
}

function bindGoal(kind, key) {
  document.querySelector(`#${kind}-goal-form`).addEventListener("submit", (event) => {
    event.preventDefault();
    studyData[key] = document.querySelector(`#${kind}-goal-input`).value.trim();
    saveStudyData();
    renderGoals();
  });
  document.querySelector(`#complete-${kind}-goal`).addEventListener("click", () => {
    if (!studyData[key]) return;
    addRecord(studyData[key], `${kind}-goal`);
    studyData[key] = "";
    saveStudyData();
    renderAll();
  });
}

bindGoal("short", "shortGoal");
bindGoal("long", "longGoal");

document.querySelector("#action-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#action-input");
  const text = input.value.trim();
  if (!text) return;
  studyData.actions.push({ id: makeId(), text });
  input.value = "";
  saveStudyData();
  renderActions();
  input.focus();
});

document.querySelector("#complete-next-action").addEventListener("click", () => {
  if (!studyData.nextAction) return;
  addRecord(studyData.nextAction.text, "action");
  studyData.nextAction = null;
  saveStudyData();
  renderAll();
});

renderAll();
