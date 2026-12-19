export const COURSES = [
  "Computer Science",
  "Data Science",
  "UX Design",
  "Business Analytics",
  "Digital Marketing",
];

export const INITIAL_STUDENTS = [
  { id: "s-1001", name: "Olivia Chen", email: "olivia.chen@example.com", course: "Computer Science", year: "Year 3", status: "Active" },
  { id: "s-1002", name: "Ethan Brooks", email: "ethan.brooks@example.com", course: "Data Science", year: "Year 2", status: "Active" },
  { id: "s-1003", name: "Sofia Patel", email: "sofia.patel@example.com", course: "UX Design", year: "Year 1", status: "Active" },
  { id: "s-1004", name: "Noah Williams", email: "noah.williams@example.com", course: "Computer Science", year: "Year 4", status: "Pending" },
  { id: "s-1005", name: "Amara Johnson", email: "amara.johnson@example.com", course: "Business Analytics", year: "Year 2", status: "Active" },
  { id: "s-1006", name: "Leo Martinez", email: "leo.martinez@example.com", course: "Data Science", year: "Year 3", status: "Active" },
  { id: "s-1007", name: "Mia Thompson", email: "mia.thompson@example.com", course: "Digital Marketing", year: "Year 1", status: "Pending" },
  { id: "s-1008", name: "Kai Anderson", email: "kai.anderson@example.com", course: "UX Design", year: "Year 2", status: "Active" },
];

export function filterStudents(students, { query = "", course = "", status = "" } = {}) {
  const search = query.trim().toLocaleLowerCase();
  return students.filter((student) => {
    const matchesSearch = !search || [student.name, student.email, student.course]
      .some((value) => value.toLocaleLowerCase().includes(search));
    return matchesSearch && (!course || student.course === course) && (!status || student.status === status);
  });
}

export function getDashboardStats(students) {
  const active = students.filter((student) => student.status === "Active").length;
  const courseCounts = students.reduce((counts, student) => {
    counts[student.course] = (counts[student.course] || 0) + 1;
    return counts;
  }, {});

  return {
    total: students.length,
    active,
    pending: students.length - active,
    courseCount: Object.keys(courseCounts).length,
    averageClassSize: Object.keys(courseCounts).length
      ? Math.round((students.length / Object.keys(courseCounts).length) * 10) / 10
      : 0,
    courseCounts,
  };
}
