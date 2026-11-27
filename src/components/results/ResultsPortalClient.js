"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { UNIVERSITIES } from "@/constants/universities";
import { OFFICIAL_RESULT_LINKS } from "@/constants/officialResultLinks";
import LiveNepalClock from "./LiveNepalClock";

/**
 * ResultsPortalClient
 * BBA Examination Results & Verification Desk
 *
 * Visual Architecture:
 * - 0. Asymmetrical 2-Row Photo Mosaic Gallery at the top (with mobile snap-scroll)
 * - 1. Editorial Title & Subtitle + sleek Live Nepal Clock bar
 * - 2. Four University Result Desks (TU, PU, KU, Purbanchal) with verified portals & SMS syntax
 * - 3. BBA 4.0 Grading System Table & GPA Conversion Formulas
 */
export default function ResultsPortalClient() {
  // Map slugs to verified official result URLs
  const linkMap = new Map(
    OFFICIAL_RESULT_LINKS.map((item) => [item.slug, item.url])
  );

  // 8 Curated Mosaic Cards reflecting University Examination Branches & Marksheets (Identical layout to About Us)
  const mosaicImages = [
    {
      id: "res-tu",
      src: "/universities/real-tu.jpg",
      alt: "Tribhuvan University Examination Controller Balkhu",
      caption: "Tribhuvan University · Central Exam Branch Balkhu",
      span: "w-[320px] sm:w-[380px] lg:w-[420px] xl:w-[450px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
    {
      id: "res-gazette",
      src: "/real-results.jpg",
      alt: "Official Semester Marksheet & Gazette Ledger",
      caption: "Official Semester Marksheet & Ledger",
      span: "w-[160px] sm:w-[190px] lg:w-[210px] xl:w-[225px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
    {
      id: "res-pu",
      src: "/universities/real-pu.jpg",
      alt: "Pokhara University Examination Controller",
      caption: "Pokhara University · Controller of Examinations Dhungepatan",
      span: "w-[180px] sm:w-[215px] lg:w-[240px] xl:w-[255px] h-[180px] sm:h-[220px] lg:h-[245px] xl:h-[265px] self-end",
    },
    {
      id: "res-sdc",
      src: "/universities/real-sdc.jpg",
      alt: "Shanker Dev Campus BBA Hall",
      caption: "Shanker Dev Campus · Kathmandu",
      span: "w-[200px] sm:w-[235px] lg:w-[260px] xl:w-[280px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
    {
      id: "res-ku",
      src: "/universities/real-ku.jpg",
      alt: "Kathmandu University KUSOM",
      caption: "Kathmandu University · KUSOM Balkumari",
      span: "w-[180px] sm:w-[215px] lg:w-[240px] xl:w-[255px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
    {
      id: "res-ledger",
      src: "/result.jpg",
      alt: "BBA Examination Evaluation",
      caption: "Semester GPA & Board Gazette Analysis",
      span: "w-[175px] sm:w-[210px] lg:w-[230px] xl:w-[245px] h-[185px] sm:h-[220px] lg:h-[245px] xl:h-[265px] self-start",
    },
    {
      id: "res-kusom",
      src: "/universities/real-kusom.jpg",
      alt: "KU School of Management Complex",
      caption: "KU School of Management Complex · Lalitpur",
      span: "w-[160px] sm:w-[190px] lg:w-[210px] xl:w-[225px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
    {
      id: "res-purbanchal",
      src: "/universities/real-purbanchal.jpg",
      alt: "Purbanchal University FMS",
      caption: "Purbanchal University · FMS Examination Office Biratnagar",
      span: "w-[340px] sm:w-[410px] lg:w-[460px] xl:w-[490px] h-[220px] sm:h-[260px] lg:h-[290px] xl:h-[310px]",
    },
  ];

  // Specific Resulting System Data per University (concise, factual, zero unwanted fluff)
  const universityExamDesks = {
    "tribhuvan-university": {
      boardName: "Faculty of Management (FOM) Office of the Dean",
      location: "Balkhu, Kathmandu",
      system: "Online roll & registration number lookup, official symbol gazette & campus notice board",
      smsCode: "BBA <Roll_No> to 33624",
    },
    "pokhara-university": {
      boardName: "Office of the Controller of Examinations",
      location: "Dhungepatan, Pokhara",
      system: "Online individual grade sheet by Symbol No. and University Registration No.",
      smsCode: "PU Online Exam Result Portal",
    },
    "kathmandu-university": {
      boardName: "Controller of Examinations / KUSOM",
      location: "Balkumari, Lalitpur",
      system: "Student intranet dashboard & official dean's gazette notification",
      smsCode: "KU Intranet Portal",
    },
    "purbanchal-university": {
      boardName: "FMS Examination Management Division",
      location: "Pushpalal Chowk, Biratnagar",
      system: "Central online examination portal & affiliated college gazette ledger",
      smsCode: "Purbanchal Exam Portal",
    },
  };

  // Official BBA 4.0 Grading Scale
  const gradingScale = [
    { grade: "A", point: "4.00", percentage: "90% & above", division: "Distinction", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { grade: "A-", point: "3.70", percentage: "80% – 89.9%", division: "Very Good", badge: "bg-teal-50 text-teal-700 border-teal-200" },
    { grade: "B+", point: "3.30", percentage: "70% – 79.9%", division: "First Division", badge: "bg-blue-50 text-blue-700 border-blue-200" },
    { grade: "B", point: "3.00", percentage: "60% – 69.9%", division: "Second Division", badge: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { grade: "B-", point: "2.70", percentage: "50% – 59.9%", division: "Pass in Subject", badge: "bg-amber-50 text-amber-800 border-amber-200" },
    { grade: "F", point: "0.00", percentage: "Below 50%", division: "Fail / Back Paper", badge: "bg-rose-50 text-rose-700 border-rose-200" },
  ];

  return (
    <article className="bg-white text-slate-900 overflow-hidden pb-16 sm:pb-24">
      {/* ========================================================================= */}
      {/* 0. TOP PHOTO MOSAIC GALLERY (EXACT ALIGNMENT MATCH WITH ABOUT US)          */}
      {/* ========================================================================= */}
      <div className="pt-8 sm:pt-12 lg:pt-14 pb-8 sm:pb-12 bg-white overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Desktop/Tablet Asymmetrical 2-Row Mosaic Grid */}
          <div className="hidden md:flex flex-col gap-4 lg:gap-5 select-none">
            
            {/* Row 1: Indented on Left (~12%), Extends to Far Right */}
            <div className="flex items-center gap-4 lg:gap-5 pl-0 lg:pl-24 xl:pl-32 justify-start lg:justify-end">
              {mosaicImages.slice(0, 4).map((img) => (
                <div
                  key={img.id}
                  className={`group relative flex-none ${img.span} rounded-2xl lg:rounded-[26px] overflow-hidden bg-slate-100 shadow-xs hover:shadow-md transition-all duration-300`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 1024px) 320px, 500px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
                    <span className="text-white text-xs font-medium tracking-tight drop-shadow-sm">
                      {img.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Row 2: Flush with Left, Leaves Open Whitespace on Right (~12%) */}
            <div className="flex items-center gap-4 lg:gap-5 pr-0 lg:pr-24 xl:pr-32 justify-start">
              {mosaicImages.slice(4, 8).map((img) => (
                <div
                  key={img.id}
                  className={`group relative flex-none ${img.span} rounded-2xl lg:rounded-[26px] overflow-hidden bg-slate-100 shadow-xs hover:shadow-md transition-all duration-300`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 1024px) 320px, 500px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3.5">
                    <span className="text-white text-xs font-medium tracking-tight drop-shadow-sm">
                      {img.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Mobile Horizontal Snap Scroll */}
          <div className="md:hidden flex gap-3.5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-none">
            {mosaicImages.map((img) => (
              <div
                key={img.id}
                className="group relative flex-none w-[270px] sm:w-[310px] h-[195px] sm:h-[220px] rounded-2xl overflow-hidden bg-slate-100 shadow-xs snap-start"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 270px, 310px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent flex items-end p-3">
                  <span className="text-white text-[11px] font-medium tracking-tight drop-shadow-sm">
                    {img.caption}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. EDITORIAL TITLE + STREAMLINED LIVE NEPAL CLOCK BAR                    */}
      {/* ========================================================================= */}
      <div className="pt-4 sm:pt-6 pb-10 sm:pb-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <div>
            <span className="text-xs font-bold text-slate-500 tracking-widest uppercase block mb-2">
              CENTRAL EXAMINATION DESK
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-normal text-slate-900 tracking-[-0.02em] leading-[1.2] text-left">
              Nepal&apos;s verified verification hub for{" "}
              <span className="font-semibold text-slate-950">
                BBA semester results.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-3 font-normal max-w-3xl leading-relaxed">
              Official semester result portals, grading scales, and marksheet guidelines across Tribhuvan University,
              Pokhara University, Kathmandu University, and Purbanchal University.
            </p>
          </div>

          {/* Redesigned Live Nepal Clock: Sleek horizontal bar fitting the layout */}
          <LiveNepalClock variant="bar" />

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. UNIVERSITY RESULT SYSTEMS (CLEAN 4-PILLAR LAYOUT)                      */}
      {/* ========================================================================= */}
      <div className="py-16 sm:py-20 bg-[#FAFBFE] border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
            <span className="text-xs font-bold text-slate-500 tracking-widest uppercase block mb-1">
              OFFICIAL EXAMINATION CONTROLLERS
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-normal text-slate-900 tracking-[-0.015em]">
              University Result Systems in{" "}
              <span className="font-semibold text-slate-950">Nepal.</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-normal">
              Direct official portals, roll-number lookup methods, and SMS verification syntax.
            </p>
          </div>

          {/* 4 Clean Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 items-stretch">
            {UNIVERSITIES.map((uni) => {
              const desk = universityExamDesks[uni.slug] || {};
              const officialUrl = linkMap.get(uni.slug) || null;

              return (
                <div
                  key={uni.slug}
                  className="bg-white rounded-2xl sm:rounded-3xl p-6 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    {/* Header: Logo & Badge */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="relative w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        {uni.logo ? (
                          <Image
                            src={uni.logo}
                            alt={uni.name}
                            width={44}
                            height={44}
                            className={`max-w-full max-h-full object-contain ${
                              uni.isRoundLogo ? "rounded-full" : ""
                            }`}
                          />
                        ) : (
                          <span className="text-sm font-black text-slate-900">
                            {uni.shortName}
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                        {uni.shortName}
                      </span>
                    </div>

                    {/* University Name & Dean Division */}
                    <div>
                      <h4 className="text-base sm:text-[17px] font-semibold text-slate-900 tracking-tight leading-snug">
                        {uni.name}
                      </h4>
                      <p className="text-xs text-blue-600 font-medium mt-1">
                        {desk.boardName}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        📍 {desk.location}
                      </p>
                    </div>

                    {/* Result Checking System Details */}
                    <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-700 block">
                          Result System:
                        </span>
                        <span className="text-[11.5px] text-slate-600 leading-relaxed">
                          {desk.system}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wide block mb-0.5">
                          Query Syntax:
                        </span>
                        <code className="text-xs font-mono font-semibold text-blue-700 block select-all">
                          {desk.smsCode}
                        </code>
                      </div>
                    </div>
                  </div>

                  {/* Action Link Button */}
                  <div className="pt-5">
                    {officialUrl ? (
                      <Button
                        href={officialUrl}
                        variant="push"
                        color="navy"
                        size="sm"
                        fullWidth
                        target="_blank"
                        rel="noopener noreferrer"
                        icon={
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        }
                        iconPosition="right"
                      >
                        Official Portal ↗
                      </Button>
                    ) : (
                      <Button
                        disabled
                        variant="outline"
                        size="sm"
                        fullWidth
                        className="opacity-60 cursor-not-allowed"
                      >
                        Link Under Review
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. BBA 4.0 GRADING SCALE & GPA CONVERSION TABLE                           */}
      {/* ========================================================================= */}
      <div className="py-16 sm:py-20 bg-white border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-3xl mb-8 sm:mb-10">
            <span className="text-xs font-bold text-slate-500 tracking-widest uppercase block mb-1">
              ACADEMIC STANDARDS
            </span>
            <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-normal text-slate-900 tracking-tight">
              BBA 4.0 Grading System &amp;{" "}
              <span className="font-semibold text-slate-950">GPA Conversion.</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Standard 4-point grading scale implemented across TU, PU, KU, and Purbanchal University.
            </p>
          </div>

          {/* Clean Grading Scale Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200/90 shadow-2xs mb-8">
            <table className="w-full text-left border-collapse bg-white">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4 sm:px-6">Grade</th>
                  <th className="py-3 px-4 sm:px-6">Grade Point (GP)</th>
                  <th className="py-3 px-4 sm:px-6">Percentage</th>
                  <th className="py-3 px-4 sm:px-6">Performance / Division</th>
                  <th className="py-3 px-4 sm:px-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {gradingScale.map((row) => (
                  <tr key={row.grade} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4 sm:px-6 font-bold text-slate-900">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md font-mono text-xs border ${row.badge}`}>
                        {row.grade}
                      </span>
                    </td>
                    <td className="py-3 px-4 sm:px-6 font-mono font-semibold text-slate-800">
                      {row.point}
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-slate-600 font-medium">
                      {row.percentage}
                    </td>
                    <td className="py-3 px-4 sm:px-6 font-semibold text-slate-900">
                      {row.division}
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-xs text-slate-500 font-medium">
                      {row.grade === "F" ? "Back paper required" : "Passed & credit earned"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Formula Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-5 sm:p-6 rounded-2xl bg-[#FAFBFE] border border-slate-200/80">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-blue-700 uppercase tracking-wide">
                Semester GPA (SGPA) Formula
              </span>
              <p className="text-sm font-semibold text-slate-900 font-mono">
                SGPA = Σ (Course Credits × Grade Point) / Total Semester Credits
              </p>
              <p className="text-xs text-slate-600">
                Calculated per semester based on 15–18 enrolled credit hours (typically 5–6 courses of 3 credits each).
              </p>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">
                Cumulative GPA (CGPA) Formula
              </span>
              <p className="text-sm font-semibold text-slate-900 font-mono">
                CGPA = Total Cumulative Points Earned / 120 Total Credits
              </p>
              <p className="text-xs text-slate-600">
                Minimum cumulative CGPA of 2.00 (Second Division) across 120 credits is required to graduate.
              </p>
            </div>
          </div>

        </div>
      </div>
    </article>
  );
}
