"use client";

import React, { useState } from "react";

const GRADE_POINTS = {
  A: { point: 4.0, label: "Distinction (90%+)" },
  "A-": { point: 3.7, label: "Very Good (80-89%)" },
  "B+": { point: 3.3, label: "First Division (70-79%)" },
  B: { point: 3.0, label: "Second Division (60-69%)" },
  "B-": { point: 2.7, label: "Pass (50-59%)" },
  F: { point: 0.0, label: "Fail / Back Paper (<50%)" },
};

const DEFAULT_COURSES = [
  { id: 1, name: "Course 1 (e.g. Financial Accounting)", credits: 3, grade: "A-" },
  { id: 2, name: "Course 2 (e.g. Business Statistics)", credits: 3, grade: "B+" },
  { id: 3, name: "Course 3 (e.g. Principles of Management)", credits: 3, grade: "A" },
  { id: 4, name: "Course 4 (e.g. Business Communication)", credits: 3, grade: "B" },
  { id: 5, name: "Course 5 (e.g. Microeconomics)", credits: 3, grade: "B+" },
];

export default function SgpaCalculator({ className = "" }) {
  const [courses, setCourses] = useState(DEFAULT_COURSES);

  const updateCourse = (id, field, value) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  const addCourse = () => {
    const nextId = courses.length ? Math.max(...courses.map((c) => c.id)) + 1 : 1;
    setCourses((prev) => [
      ...prev,
      { id: nextId, name: `Course ${nextId}`, credits: 3, grade: "B" },
    ]);
  };

  const removeCourse = (id) => {
    if (courses.length <= 1) return;
    setCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const resetCourses = () => {
    setCourses(DEFAULT_COURSES);
  };

  // Calculations
  let totalCredits = 0;
  let totalWeightedPoints = 0;
  let hasFailGrade = false;

  courses.forEach((c) => {
    const cred = Number(c.credits) || 0;
    const gp = GRADE_POINTS[c.grade]?.point ?? 0;
    if (c.grade === "F") hasFailGrade = true;
    totalCredits += cred;
    totalWeightedPoints += cred * gp;
  });

  const sgpa = totalCredits > 0 ? (totalWeightedPoints / totalCredits).toFixed(2) : "0.00";
  const numSgpa = parseFloat(sgpa);

  let division = "Pass";
  let divisionColor = "text-blue-600";
  let divisionBg = "bg-blue-50 border-blue-200";

  if (hasFailGrade) {
    division = "Back Paper Required";
    divisionColor = "text-rose-600";
    divisionBg = "bg-rose-50 border-rose-200";
  } else if (numSgpa >= 3.7) {
    division = "Distinction (Honors)";
    divisionColor = "text-emerald-700";
    divisionBg = "bg-emerald-50 border-emerald-200";
  } else if (numSgpa >= 3.3) {
    division = "First Division";
    divisionColor = "text-blue-700";
    divisionBg = "bg-blue-50 border-blue-200";
  } else if (numSgpa >= 3.0) {
    division = "Second Division";
    divisionColor = "text-amber-700";
    divisionBg = "bg-amber-50 border-amber-200";
  } else {
    division = "Pass in Individual Courses";
    divisionColor = "text-slate-700";
    divisionBg = "bg-slate-100 border-slate-200";
  }

  return (
    <div
      className={`bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xs text-slate-900 ${className}`.trim()}
    >
      <div className="border-b border-slate-100 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-slate-500 tracking-widest uppercase block mb-1">
            ACADEMIC CALCULATION DESK
          </span>
          <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Interactive BBA SGPA Calculator
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Simulate your semester grade point average using Nepal&apos;s 4.0 credit-weighted system.
          </p>
        </div>

        <button
          type="button"
          onClick={resetCourses}
          className="self-start sm:self-auto text-xs text-slate-500 hover:text-slate-800 font-medium underline cursor-pointer"
        >
          Reset to default (5 courses)
        </button>
      </div>

      {/* Course List Rows */}
      <div className="space-y-3 mb-6">
        <div className="hidden sm:grid grid-cols-12 gap-3 text-xs font-bold text-slate-500 uppercase tracking-wider pb-2 border-b border-slate-100">
          <div className="col-span-6">Subject / Course Title</div>
          <div className="col-span-2 text-center">Credit Hours</div>
          <div className="col-span-3">Grade Awarded</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        {courses.map((course, idx) => (
          <div
            key={course.id}
            className="p-3.5 sm:p-2.5 rounded-xl bg-slate-50/80 border border-slate-200/60 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
          >
            {/* Title */}
            <div className="sm:col-span-6">
              <input
                type="text"
                value={course.name}
                onChange={(e) => updateCourse(course.id, "name", e.target.value)}
                placeholder={`Course ${idx + 1}`}
                className="w-full text-xs sm:text-sm font-medium text-slate-900 bg-transparent focus:bg-white px-2 py-1.5 rounded border border-transparent focus:border-slate-300 focus:outline-none transition"
              />
            </div>

            {/* Credit Hours */}
            <div className="sm:col-span-2 flex items-center justify-between sm:justify-center gap-2">
              <span className="sm:hidden text-xs text-slate-500 font-medium">Credits:</span>
              <select
                value={course.credits}
                onChange={(e) => updateCourse(course.id, "credits", Number(e.target.value))}
                className="text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value={1}>1 cr</option>
                <option value={2}>2 cr</option>
                <option value={3}>3 cr (Standard)</option>
                <option value={4}>4 cr</option>
              </select>
            </div>

            {/* Letter Grade */}
            <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2">
              <span className="sm:hidden text-xs text-slate-500 font-medium">Grade:</span>
              <select
                value={course.grade}
                onChange={(e) => updateCourse(course.id, "grade", e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-600 cursor-pointer"
              >
                {Object.keys(GRADE_POINTS).map((g) => (
                  <option key={g} value={g}>
                    {g} ({GRADE_POINTS[g].point.toFixed(2)}) — {GRADE_POINTS[g].label}
                  </option>
                ))}
              </select>
            </div>

            {/* Remove Action */}
            <div className="sm:col-span-1 text-right">
              <button
                type="button"
                onClick={() => removeCourse(course.id)}
                disabled={courses.length <= 1}
                aria-label="Remove subject"
                className="text-slate-400 hover:text-rose-600 disabled:opacity-30 disabled:hover:text-slate-400 text-xs font-semibold px-2 py-1 rounded transition cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Course Button */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={addCourse}
          className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
        >
          <span>+</span>
          <span>Add Subject (e.g. Elective / 6th Course)</span>
        </button>

        <span className="text-xs text-slate-500">
          Total subjects: <strong>{courses.length}</strong>
        </span>
      </div>

      {/* Result Summary Bar */}
      <div className="pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Credits */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Semester Credits
          </span>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {totalCredits}
            </span>
            <span className="text-xs text-slate-500 font-medium">credit hours</span>
          </div>
        </div>

        {/* Calculated SGPA */}
        <div className="bg-[#0E1E45] border border-amber-400/20 rounded-2xl p-4 text-white flex flex-col justify-between shadow-xs">
          <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
            Calculated SGPA
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white tabular-nums tracking-tight">
              {sgpa}
            </span>
            <span className="text-xs font-bold text-amber-400 font-mono">/ 4.00</span>
          </div>
        </div>

        {/* Division Equivalent */}
        <div className={`${divisionBg} border rounded-2xl p-4 flex flex-col justify-between`}>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Classification / Status
          </span>
          <div className="mt-2">
            <span className={`text-base sm:text-lg font-bold tracking-tight ${divisionColor}`}>
              {division}
            </span>
            <p className="text-[11px] text-slate-600 mt-0.5">
              {hasFailGrade
                ? "Grade F requires appearing in chance/back paper exam."
                : "Eligible for uninterrupted semester progression."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
