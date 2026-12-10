"use strict";

const STORAGE_KEY = "ankit.student-ledger.records.v1";
const demoStudents = [
  { key: "demo-1", name: "Maya Chen", code: "ST-104", program: "Data Science", year: "Year 2", score: 92.5, email: "maya.chen@example.com" },
  { key: "demo-2", name: "Noah Williams", code: "ST-108", program: "Business Studies", year: "Year 3", score: 84, email: "noah.williams@example.com" },
  { key: "demo-3", name: "Aisha Patel", code: "ST-112", program: "Computer Science", year: "Year 1", score: 96, email: "aisha.patel@example.com" },
  { key: "demo-4", name: "Leo Martinez", code: "ST-117", program: "Design", year: "Year 2", score: 78.5, email: "leo.martinez@example.com" },
  { key: "demo-5", name: "Zara Ahmed", code: "ST-121", program: "Data Science", year: "Graduate", score: 88, email: "zara.ahmed@example.com" }
];

const elements = {
  addButton: document.querySelector("#add-student"),
  average: document.querySelector("#average-score"),
  closeDialog: document.querySelector("#close-dialog"),
  dialog: document.querySelector("#student-dialog"),
  dialogTitle: document.querySelector("#dialog-title"),
  exportButton: document.querySelector("#nav-export"),
  footerCount: document.querySelector("#footer-count"),
  form: document.querySelector("#student-form"),
  formError: document.querySelector("#form-error"),
  name: document.querySelector("#student-name"),
  programCount: document.querySelector("#program-count"),
  recordKey: document.querySelector("#record-key"),
  results: document.querySelector("#results-label"),
  rows: document.querySelector("#student-rows"),
  saveButton: document.querySelector("#save-student"),
  search: document.querySelector("#student-search"),
  today: document.querySelector("#today-label"),
  toast: document.querySelector("#toast"),
  topScore: document.querySelector("#top-score"),
  topStudent: document.querySelector("#top-student"),
  total: document.querySelector("#total-count")
};

let students = loadStudents();
let toastTimer;

elements.today.textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric"
}).format(new Date());

function loadStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demoStudents));
      return demoStudents.map((student) => ({ ...student }));
    }

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) {
      throw new TypeError("Saved student records are not a list.");
    }
    return parsed;
  } catch (error) {
    window.setTimeout(() => showToast("Saved records could not be read. Changes may not persist."), 0);
    console.error("Could not load student records:", error);
    return demoStudents.map((student) => ({ ...student }));
  }
}

function persistStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch (error) {
    console.error("Could not save student records:", error);
    showToast("Could not save changes in this browser.");
    return false;
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("visible"), 2600);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createAction(label, symbol, key, action) {
  const button = makeElement("button", "row-action", symbol);
  button.type = "button";
  button.dataset.action = action;
  button.dataset.key = key;
  button.setAttribute("aria-label", `${action} ${label}`);
  button.title = `${action} student`;
  return button;
}

function addEmptyMessage() {
  const row = document.createElement("tr");
  const cell = makeElement("td", "empty-cell");
  cell.colSpan = 6;

  const heading = makeElement("strong", "", elements.search.value.trim() ? "No matching students" : "Your roster is ready");
  const detail = makeElement(
    "span",
    "",
    elements.search.value.trim()
      ? "Try another name, ID, program, or email."
      : "Add a student to start building your class list."
  );
  cell.append(heading, detail);
  row.append(cell);
  elements.rows.append(row);
}

function makeStudentRow(student, index) {
  const row = document.createElement("tr");

  const studentCell = document.createElement("td");
  const studentInfo = makeElement("div", "student-cell");
  const avatar = makeElement("span", `avatar avatar-tone-${index % 5}`, initials(student.name));
  avatar.setAttribute("aria-hidden", "true");
  const copy = makeElement("span", "student-copy");
  copy.append(makeElement("strong", "", student.name), makeElement("small", "", student.code));
  studentInfo.append(avatar, copy);
  studentCell.append(studentInfo);

  const programCell = makeElement("td");
  programCell.append(makeElement("span", "program-name", student.program));

  const yearCell = makeElement("td", "", student.year);

  const scoreCell = document.createElement("td");
  const scoreContent = makeElement("div", "score-cell");
  const score = Number(student.score);
  const scoreText = makeElement("span", "score-number", `${score.toFixed(1)}%`);
  const track = makeElement("span", "score-track");
  const fill = document.createElement("span");
  fill.style.width = `${Math.max(0, Math.min(100, score))}%`;
  track.append(fill);
  const statusText = score >= 90 ? "Excellent" : score >= 75 ? "On track" : "Support";
  scoreContent.append(scoreText, track, makeElement("span", "score-status", statusText));
  scoreCell.append(scoreContent);

  const emailCell = document.createElement("td");
  const email = makeElement("a", "email-link", student.email);
  email.href = `mailto:${encodeURIComponent(student.email)}`;
  emailCell.append(email);

  const actionsCell = document.createElement("td");
  const actions = makeElement("div", "row-actions");
  actions.append(createAction(student.name, "↗", student.key, "Edit"));
  actions.append(createAction(student.name, "×", student.key, "Delete"));
  actionsCell.append(actions);

  row.append(studentCell, programCell, yearCell, scoreCell, emailCell, actionsCell);
  return row;
}

function render() {
  const query = elements.search.value.trim().toLocaleLowerCase();
  const visibleStudents = students
    .filter((student) => [student.name, student.code, student.program, student.year, student.email]
      .some((value) => String(value).toLocaleLowerCase().includes(query)))
    .sort((left, right) => left.name.localeCompare(right.name));

  elements.rows.replaceChildren();
  if (visibleStudents.length === 0) {
    addEmptyMessage();
  } else {
    visibleStudents.forEach((student, index) => elements.rows.append(makeStudentRow(student, index)));
  }

  const count = students.length;
  const average = count
    ? students.reduce((sum, student) => sum + Number(student.score), 0) / count
    : null;
  const top = count ? students.reduce((best, student) => Number(student.score) > Number(best.score) ? student : best) : null;
  const programs = new Set(students.map((student) => student.program.trim().toLocaleLowerCase()));

  elements.total.textContent = String(count);
  elements.average.textContent = average === null ? "—" : `${average.toFixed(1)}%`;
  elements.topScore.textContent = top ? `${Number(top.score).toFixed(1)}%` : "—";
  elements.topStudent.textContent = top ? top.name : "Add a student to get started";
  elements.programCount.textContent = String(programs.size);
  elements.results.textContent = `${visibleStudents.length} ${visibleStudents.length === 1 ? "student" : "students"}${query ? ` matching “${elements.search.value.trim()}”` : ""}`;
  elements.footerCount.textContent = query
    ? `Showing ${visibleStudents.length} of ${count} students`
    : `Showing all ${count} ${count === 1 ? "student" : "students"}`;
}

function clearFormError() {
  elements.formError.textContent = "";
}

function openForm(student) {
  elements.form.reset();
  clearFormError();
  elements.recordKey.value = student ? student.key : "";
  elements.dialogTitle.textContent = student ? "Edit student" : "Add a student";
  elements.saveButton.textContent = student ? "Save changes" : "Save student";

  if (student) {
    elements.name.value = student.name;
    document.querySelector("#student-code").value = student.code;
    document.querySelector("#student-program").value = student.program;
    document.querySelector("#student-year").value = student.year;
    document.querySelector("#student-score").value = String(student.score);
    document.querySelector("#student-email").value = student.email;
  }

  elements.dialog.showModal();
  elements.name.focus();
}

function submitStudent(event) {
  event.preventDefault();
  clearFormError();

  if (!elements.form.reportValidity()) return;

  const data = new FormData(elements.form);
  const key = String(data.get("recordKey") || "");
  const student = {
    key: key || `student-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: String(data.get("name")).trim(),
    code: String(data.get("studentCode")).trim().toUpperCase(),
    program: String(data.get("program")).trim(),
    year: String(data.get("year")),
    score: Number(data.get("score")),
    email: String(data.get("email")).trim().toLowerCase()
  };
  const duplicate = students.some((item) => item.code.toLocaleLowerCase() === student.code.toLocaleLowerCase() && item.key !== key);

  if (duplicate) {
    elements.formError.textContent = `Student ID ${student.code} is already in use.`;
    document.querySelector("#student-code").focus();
    return;
  }

  if (key) {
    students = students.map((item) => item.key === key ? student : item);
  } else {
    students = [...students, student];
  }

  if (persistStudents()) {
    elements.dialog.close();
    render();
    showToast(key ? "Student details updated." : "Student added to your roster.");
  }
}

function deleteStudent(key) {
  const student = students.find((item) => item.key === key);
  if (!student || !window.confirm(`Remove ${student.name} from this roster?`)) return;
  students = students.filter((item) => item.key !== key);
  if (persistStudents()) {
    render();
    showToast("Student removed.");
  }
}

function exportCsv() {
  const columns = ["Name", "Student ID", "Program", "Year", "Score", "Email"];
  const values = students.map((student) => [student.name, student.code, student.program, student.year, student.score, student.email]);
  const escapeCsv = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const content = [columns, ...values].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
  const file = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "student-ledger.csv";
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Student records exported.");
}

elements.addButton.addEventListener("click", () => openForm(null));
elements.closeDialog.addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => elements.dialog.close());
elements.form.addEventListener("submit", submitStudent);
elements.search.addEventListener("input", render);
elements.exportButton.addEventListener("click", exportCsv);

elements.rows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find((item) => item.key === button.dataset.key);
  if (!student) return;
  if (button.dataset.action === "Edit") openForm(student);
  if (button.dataset.action === "Delete") deleteStudent(student.key);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && !elements.dialog.open && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    elements.search.focus();
  }
});

render();
