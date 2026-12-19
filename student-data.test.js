import test from "node:test";
import assert from "node:assert/strict";
import { filterStudents, getDashboardStats } from "./student-data.js";

const students = [
  { name: "Ava Stone", email: "ava@example.com", course: "Computer Science", status: "Active" },
  { name: "Noah Reed", email: "noah@example.com", course: "Data Science", status: "Pending" },
  { name: "Mia Chen", email: "mia@example.com", course: "Computer Science", status: "Active" },
];

test("search matches student name, email, and course without case sensitivity", () => {
  assert.deepEqual(filterStudents(students, { query: "AVA" }), [students[0]]);
  assert.deepEqual(filterStudents(students, { query: "NOAH@" }), [students[1]]);
  assert.deepEqual(filterStudents(students, { query: "science" }), students);
});

test("course and status filters can be combined", () => {
  assert.deepEqual(filterStudents(students, { course: "Computer Science", status: "Active" }), [students[0], students[2]]);
  assert.deepEqual(filterStudents(students, { course: "Data Science", status: "Active" }), []);
});

test("dashboard statistics include total, active, pending, unique courses and average class size", () => {
  assert.deepEqual(getDashboardStats(students), {
    total: 3,
    active: 2,
    pending: 1,
    courseCount: 2,
    averageClassSize: 1.5,
    courseCounts: { "Computer Science": 2, "Data Science": 1 },
  });
});

test("dashboard statistics handle an empty roster", () => {
  assert.deepEqual(getDashboardStats([]), {
    total: 0,
    active: 0,
    pending: 0,
    courseCount: 0,
    averageClassSize: 0,
    courseCounts: {},
  });
});
