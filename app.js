import { COURSES, INITIAL_STUDENTS, filterStudents, getDashboardStats } from "./student-data.js";

const STORAGE_KEY = "classly.students.v1";
const AVATAR_COLORS = [
  ["#f1eaff", "#8465c7"], ["#e6f4ff", "#4d8cbf"], ["#fff0e8", "#c77c53"],
  ["#e8f7ef", "#489775"], ["#fff5dc", "#b58a36"], ["#fceaf0", "#be6884"],
];
const CHART_COLORS = ["#7966e8", "#f0a66f", "#57b99a", "#76a8e8", "#eac867"];

const elements = {
  totalStudents: document.querySelector("#total-students"),
  totalCourses: document.querySelector("#total-courses"),
  activeStudents: document.querySelector("#active-students"),
  averageClassSize: document.querySelector("#average-class-size"),
  activityActive: document.querySelector("#activity-active"),
  activityRate: document.querySelector("#activity-rate"),
  activeBar: document.querySelector("#activity-active-bar"),
  pendingBar: document.querySelector("#activity-pending-bar"),
  activeCount: document.querySelector("#activity-active-count"),
  pendingCount: document.querySelector("#activity-pending-count"),
  courseTotal: document.querySelector("#course-chart-total"),
  courseDonut: document.querySelector("#course-donut"),
  courseLegend: document.querySelector("#course-legend"),
  search: document.querySelector("#student-search"),
  courseFilter: document.querySelector("#course-filter"),
  statusFilter: document.querySelector("#status-filter"),
  tableBody: document.querySelector("#student-table-body"),
  tableCount: document.querySelector("#table-count"),
  tableSummary: document.querySelector("#table-summary"),
  navCount: document.querySelector("#nav-student-count"),
  emptyState: document.querySelector("#empty-state"),
  dialog: document.querySelector("#student-dialog"),
  form: document.querySelector("#student-form"),
  toast: document.querySelector("#toast"),
};

let students = loadStudents();
let toastTimeout;

function loadStudents() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [...INITIAL_STUDENTS];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.some((student) => !student || typeof student.id !== "string")) {
      throw new Error("Stored student records have an invalid format.");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load student records from browser storage.", error);
    return [...INITIAL_STUDENTS];
  }
}

function saveStudents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  } catch (error) {
    console.error("Could not save student records to browser storage.", error);
    showToast("Changes could not be saved in this browser.");
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

function renderStudents() {
  const visibleStudents = filterStudents(students, {
    query: elements.search.value,
    course: elements.courseFilter.value,
    status: elements.statusFilter.value,
  });

  elements.tableBody.innerHTML = visibleStudents.map((student, index) => {
    const colors = AVATAR_COLORS[index % AVATAR_COLORS.length];
    const statusClass = student.status === "Pending" ? "status-pending" : "status-active";
    return `<tr>
      <td><div class="student-cell"><span class="student-avatar" style="color:${colors[1]};background:${colors[0]}">${escapeHtml(initials(student.name))}</span><span class="student-info"><strong>${escapeHtml(student.name)}</strong><small>${escapeHtml(student.email)}</small></span></div></td>
      <td class="course-cell">${escapeHtml(student.course)}</td>
      <td class="year-cell">${escapeHtml(student.year)}</td>
      <td><span class="status-badge ${statusClass}">${escapeHtml(student.status)}</span></td>
      <td><span class="row-actions"><button class="row-action" type="button" data-action="edit" data-id="${escapeHtml(student.id)}" aria-label="Edit ${escapeHtml(student.name)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.8 4.2 3 3M4 16l3.2-.7L16 6.5a1.8 1.8 0 0 0-2.5-2.5l-8.8 8.8L4 16Z" /></svg></button><button class="row-action delete" type="button" data-action="delete" data-id="${escapeHtml(student.id)}" aria-label="Delete ${escapeHtml(student.name)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2m2.5 0-.7 10H6.2L5.5 6M8.5 9v4m3-4v4" /></svg></button></span></td>
    </tr>`;
  }).join("");

  elements.emptyState.hidden = visibleStudents.length > 0;
  elements.tableCount.textContent = visibleStudents.length;
  elements.tableSummary.textContent = `Showing ${visibleStudents.length} of ${students.length} students`;
}

function renderCourseOptions() {
  const existingCourses = new Set(students.map((student) => student.course));
  const allCourses = [...new Set([...COURSES, ...existingCourses])].sort((a, b) => a.localeCompare(b));
  const selectedFilter = elements.courseFilter.value;
  elements.courseFilter.innerHTML = `<option value="">All courses</option>${allCourses.map((course) => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join("")}`;
  elements.courseFilter.value = selectedFilter;
  document.querySelector("#student-course").innerHTML = allCourses.map((course) => `<option value="${escapeHtml(course)}">${escapeHtml(course)}</option>`).join("");
}

function renderDashboard() {
  const stats = getDashboardStats(students);
  const percentage = stats.total ? Math.round((stats.active / stats.total) * 100) : 0;

  elements.totalStudents.textContent = stats.total;
  elements.totalCourses.textContent = stats.courseCount;
  elements.activeStudents.textContent = stats.active;
  elements.averageClassSize.textContent = stats.averageClassSize;
  elements.activityActive.textContent = stats.active;
  elements.activityRate.textContent = `${percentage}% active`;
  elements.activeCount.textContent = stats.active;
  elements.pendingCount.textContent = stats.pending;
  elements.navCount.textContent = String(stats.total).padStart(2, "0");
  elements.courseTotal.textContent = stats.total;
  elements.activeBar.style.width = `${percentage}%`;
  elements.pendingBar.style.width = `${stats.total ? 100 - percentage : 0}%`;

  const courseEntries = Object.entries(stats.courseCounts).sort((a, b) => b[1] - a[1]);
  let offset = 0;
  const segments = courseEntries.map(([, count], index) => {
    const start = offset;
    offset += stats.total ? (count / stats.total) * 100 : 0;
    return `${CHART_COLORS[index % CHART_COLORS.length]} ${start}% ${offset}%`;
  });
  elements.courseDonut.style.setProperty("--chart-gradient", segments.length
    ? `conic-gradient(${segments.join(",")})`
    : "conic-gradient(#ececf2 0 100%)");
  elements.courseLegend.innerHTML = courseEntries.map(([course, count], index) =>
    `<div class="course-legend-item"><i style="background:${CHART_COLORS[index % CHART_COLORS.length]}"></i><span>${escapeHtml(course)}</span><strong>${count}</strong></div>`,
  ).join("");

  renderStudents();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => elements.toast.classList.remove("visible"), 2600);
}

function openStudentDialog(student) {
  elements.form.reset();
  document.querySelector("#student-id").value = student?.id || "";
  document.querySelector("#student-name").value = student?.name || "";
  document.querySelector("#student-email").value = student?.email || "";
  document.querySelector("#student-year").value = student?.year || "Year 1";
  document.querySelector("#student-status").value = student?.status || "Active";
  document.querySelector("#student-course").value = student?.course || COURSES[0];
  document.querySelector("#dialog-title").textContent = student ? "Edit student" : "Add a student";
  document.querySelector("#save-student-button").textContent = student ? "Save changes" : "Add student";
  elements.dialog.showModal();
  document.querySelector("#student-name").focus();
}

function handleSubmit(event) {
  event.preventDefault();
  const id = document.querySelector("#student-id").value;
  const email = document.querySelector("#student-email").value.trim();
  const duplicate = students.some((student) => student.email.toLocaleLowerCase() === email.toLocaleLowerCase() && student.id !== id);
  if (duplicate) {
    document.querySelector("#student-email").setCustomValidity("A student with this email already exists.");
    document.querySelector("#student-email").reportValidity();
    return;
  }
  document.querySelector("#student-email").setCustomValidity("");

  const student = {
    id: id || `s-${crypto.randomUUID()}`,
    name: document.querySelector("#student-name").value.trim(),
    email,
    course: document.querySelector("#student-course").value,
    year: document.querySelector("#student-year").value,
    status: document.querySelector("#student-status").value,
  };
  students = id ? students.map((item) => item.id === id ? student : item) : [student, ...students];
  saveStudents();
  renderCourseOptions();
  renderDashboard();
  elements.dialog.close();
  showToast(id ? "Student record updated." : "Student added successfully.");
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const student = students.find((item) => item.id === button.dataset.id);
  if (!student) return;
  if (button.dataset.action === "edit") openStudentDialog(student);
  if (button.dataset.action === "delete" && window.confirm(`Delete ${student.name}'s student record? This cannot be undone.`)) {
    students = students.filter((item) => item.id !== student.id);
    saveStudents();
    renderCourseOptions();
    renderDashboard();
    showToast("Student record deleted.");
  }
}

function exportStudents() {
  const rows = [
    ["Name", "Email", "Course", "Year", "Status"],
    ...filterStudents(students, {
      query: elements.search.value,
      course: elements.courseFilter.value,
      status: elements.statusFilter.value,
    }).map(({ name, email, course, year, status }) => [name, email, course, year, status]),
  ];
  const csv = rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "classly-students.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Student records exported.");
}

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(undefined, {
  weekday: "short", month: "short", day: "numeric", year: "numeric",
}).format(new Date());
renderCourseOptions();
renderDashboard();

document.querySelector("#add-student-button").addEventListener("click", () => openStudentDialog());
document.querySelector("#close-dialog-button").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancel-dialog-button").addEventListener("click", () => elements.dialog.close());
elements.form.addEventListener("submit", handleSubmit);
elements.tableBody.addEventListener("click", handleTableAction);
elements.search.addEventListener("input", renderStudents);
elements.courseFilter.addEventListener("change", renderStudents);
elements.statusFilter.addEventListener("change", renderStudents);
document.querySelector("#clear-filters-button").addEventListener("click", () => {
  elements.search.value = "";
  elements.courseFilter.value = "";
  elements.statusFilter.value = "";
  renderStudents();
});
document.querySelector("#export-button").addEventListener("click", exportStudents);
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLocaleLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});
