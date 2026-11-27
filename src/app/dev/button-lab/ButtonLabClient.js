"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button, SegmentedTabs, ArcadeButton } from "@/components/ui/Button";

// Owner's Target Mapping Table Data
const STYLE_MAP_DATA = [
  {
    id: "A",
    name: "glow",
    label: 'A "glow"',
    role: "Hero & High-Impact Call to Action",
    target: "Dark backgrounds only: Homepage Hero primary CTA ('Start Studying Free'), Night/Dark study banners, Results countdown action",
    specs: "Navy pill fill, 2px rotating conic border (yellow, cyan, violet, pink, yellow) via @property --ui-a (3.2s), blurred back glow, 4px arrow slide on hover. Pauses off-screen & under reduced motion.",
    a11y: "3px gold focus ring, accessible color contrast on dark backgrounds, screen reader labels, motion pauses under reduced motion.",
  },
  {
    id: "B",
    name: "push",
    label: 'B "push"',
    role: "Tactile 3D Action Cards & CTAs",
    target: "Study Resources cards, Note library 'Read Notes' card actions, Subject outline primary triggers, interactive course tools",
    specs: "3 layers (shadow, 3D extruded edge, front). Yellow (#F5B82E) and Navy (#12264F) colorways. Hover lifts 2px, active presses down with 60ms transition.",
    a11y: "Min 44px touch height, clear tactile feedback, 3px gold focus ring, instant state change under reduced motion.",
  },
  {
    id: "C",
    name: "arrow",
    label: 'C "arrow"',
    role: "Directory Navigation & Exploration",
    target: "'Explore All Notes →', 'Read full notes →', Quick jump to syllabus, Semester subject cards",
    specs: "Navy pill with label & yellow circle holding arrow. On hover: pill lightens & lifts 2px, circle's arrow tilts -45° and slides 3px. Sizes: md and sm.",
    a11y: "Pill and circle high contrast, keyboard accessible, icon hidden from SR (text conveys destination).",
  },
  {
    id: "D",
    name: "submit",
    label: 'D "submit"',
    role: "Interactive Form Submission & Feedback",
    target: "'Suggest a note' modal form, Notice Board 'Request Post' modal, Results email/SMS alert form, Contact message forms",
    specs: "Morphing pill: label fades out on submit, spinner while loading, morphs to #0E9F6E green with self-drawing SVG checkmark and 'Done' text, 2s auto-reset. Shake animation & red state for error.",
    a11y: "aria-busy during loading, role='status' live region with SR announcements ('Submitting...', 'Done - Completed successfully', 'Submission failed').",
  },
  {
    id: "E",
    name: "outline",
    label: 'E "outline"',
    role: "Secondary & Non-Destructive Actions",
    target: "Secondary modal buttons ('Cancel', 'Close'), Syllabus quick view, Question paper filter resets, Outline modal triggers",
    specs: "White pill with 1.5px navy border. On hover: navy fill wipes in from left via background-size transition (0% to 100%), text turns white smoothly.",
    a11y: "1.5px high contrast border, clear visible states, WCAG AAA compliant text contrast in both rest and hovered states.",
  },
  {
    id: "F",
    name: "ghost",
    label: 'F "ghost"',
    role: "Minimal Inline & Navigation Links",
    target: "Header top nav items, Footer legal/site links, 'Back to notes' breadcrumb triggers, inline 'Learn more' details",
    specs: "Text button with expanding underline that grows from left (scaleX 0 to 1) on hover. Zero box clutter.",
    a11y: "Min 44px touch target, visible 3px focus ring, full keyboard accessibility, no layout shift on hover.",
  },
  {
    id: "G",
    name: "SegmentedTabs",
    label: "G SegmentedTabs",
    role: "Accessible Filter & Mode Switching",
    target: "Semester filter (Semesters 1 to 8), Resource category switcher (Notes, Syllabus, Papers), Reader theme switch (Light, Sepia, Dark)",
    specs: "#EEF1F7 pill container with 4px padding. Navy pill thumb slides to active tab via offsetLeft/offsetWidth measurement. Re-measures on resize and font load. Optional count badge. Mobile horizontal scroll.",
    a11y: "role='tablist' with Left/Right/Up/Down/Home/End arrow key navigation, aria-selected, tabIndex management, high contrast active thumb.",
  },
  {
    id: "H",
    name: "icon",
    label: 'H "icon"',
    role: "Utility & Dismissal Controls",
    target: "Modal close buttons (✕), Fullscreen reader toggle, Search dock toggle, Web Share trigger, Font size adjustment pills",
    specs: "44px circle with hairline border. On hover: lifts 2px, deepens border to navy, icon scales 1.15 and tilts 6 degrees.",
    a11y: "Explicit aria-label required, 44x44px touch target, visible 3px gold focus ring, accessible to screen readers.",
  },
  {
    id: "I",
    name: "arcade",
    label: 'I "arcade"',
    role: "Delight, Celebrations & Fun Interactions",
    target: "Support Us / 'Buy Chiya' page, Community celebratory Easter eggs, Quiz completion milestones (fun pages only)",
    specs: "Big round red 3D arcade button with radial gradient, thick bottom edge (box-shadow: 0 8px 0 #771D1D), inner shadow. Presses down on active, emits radial burst of floating hearts.",
    a11y: "Keyboard accessible (Space/Enter triggers burst), 3px focus ring, instant press under reduced motion.",
  },
];

export default function ButtonLabClient() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [activeSection, setActiveSection] = useState("all");

  // Style D Submit Interactive Demo State
  const [submitStatus, setSubmitStatus] = useState("idle");

  // Style G Segmented Tabs Demo State
  const [demoTab, setDemoTab] = useState("sem-1");

  const demoTabsList = [
    { id: "sem-1", label: "Semester 1", badge: 5 },
    { id: "sem-2", label: "Semester 2", badge: 5 },
    { id: "sem-3", label: "Semester 3", badge: 5 },
    { id: "sem-4", label: "Semester 4", badge: 5 },
    { id: "sem-5", label: "Semester 5", badge: 6 },
    { id: "sem-6", label: "Semester 6", badge: 6 },
    { id: "sem-7", label: "Semester 7", badge: 5 },
    { id: "sem-8", label: "Semester 8", badge: 5 },
  ];

  const handleSimulateSubmit = () => {
    setSubmitStatus("loading");
    setTimeout(() => {
      setSubmitStatus("success");
    }, 1500);
  };

  return (
    <div
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className="min-h-screen bg-[#F8FAFC] text-[#1B2440] font-sans pb-24 transition-colors"
    >
      {/* Top Banner / Toolbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#12264F] text-amber-400 uppercase tracking-wider">
                DEV ONLY
              </span>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-[#12264F]">
                Button Lab — Styles A to I
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Specification, states matrix (default, hover, focus, active, loading, disabled), and owner refresh map
            </p>
          </div>

          {/* Quick Toolbar Controls */}
          <div className="flex items-center flex-wrap gap-3">
            {/* Reduced Motion Switch */}
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-full border border-slate-200 transition-colors select-none">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="rounded text-[#12264F] focus:ring-[#F5B82E]"
              />
              <span>Simulate Reduced Motion</span>
              {reducedMotion && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              )}
            </label>

            <Link
              href="/"
              className="text-xs font-bold text-slate-600 hover:text-[#12264F] transition-colors"
            >
              ← Back to Site
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Navigation jump pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Jump to:
          </span>
          {["map", "A", "B", "C", "D", "E", "F", "G", "H", "I"].map((id) => (
            <a
              key={id}
              href={`#section-${id}`}
              className="px-3 py-1 text-xs font-bold rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-[#12264F] transition-colors shrink-0 shadow-2xs"
            >
              {id === "map" ? "Live Refresh Map" : `Style ${id}`}
            </a>
          ))}
        </div>

        {/* ================================================================= */}
        {/* LIVE MAPPING TABLE (OWNER'S LIST)                                 */}
        {/* ================================================================= */}
        <section id="section-map" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#F5B82E] bg-[#12264F] px-2.5 py-0.5 rounded">
              OWNER&apos;S REFRESH SPECIFICATION
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
              Live Component Mapping Table
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Authoritative list of planned placement locations and technical specifications for button styles A through I across the BBA Easy Notes platform.
            </p>
          </div>

          <div className="overflow-x-auto [scrollbar-width:thin]">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase tracking-wider font-bold text-[11px]">
                  <th className="py-3 px-3">Style</th>
                  <th className="py-3 px-3">Name</th>
                  <th className="py-3 px-4">Role & Targeted Placement</th>
                  <th className="py-3 px-4">Visual & Motion Specs</th>
                  <th className="py-3 px-4">Accessibility & Constraints</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {STYLE_MAP_DATA.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-3 font-serif font-bold text-[#12264F] text-base">
                      {row.id}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        {row.name}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#12264F]">{row.role}</div>
                      <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">{row.target}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 leading-relaxed max-w-sm">
                      {row.specs}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 leading-relaxed max-w-xs">
                      {row.a11y}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE A: GLOW (Dark backgrounds only)                             */}
        {/* ================================================================= */}
        <section id="section-A" className="bg-[#0B1528] text-white rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl">
          <div className="border-b border-slate-800 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded border border-amber-400/20">
                STYLE A • DARK BACKGROUNDS ONLY
              </span>
              <h2 className="text-2xl font-serif font-bold text-white mt-2">
                &ldquo;glow&rdquo; — Rotating Conic Gradient Pill
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                2px rotating conic border with @property --ui-a (3.2s), blurred back glow, 4px arrow hover slide, off-screen pause via IntersectionObserver.
              </p>
            </div>
            <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800 shrink-0">
              Target: <span className="text-amber-300 font-semibold">Hero Primary CTA</span>
            </div>
          </div>

          {/* States Matrix on Dark Background */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 pt-2">
            {/* Default */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Default</span>
              <Button variant="glow">Start Free</Button>
            </div>

            {/* Hover State */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Simulated Hover</span>
              <Button variant="glow" simulatedState="hover">Start Free</Button>
            </div>

            {/* Focused State */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Focus Ring (3px Gold)</span>
              <Button variant="glow" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                Start Free
              </Button>
            </div>

            {/* Active State */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Active</span>
              <Button variant="glow" simulatedState="active">Start Free</Button>
            </div>

            {/* Loading State */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Loading</span>
              <Button variant="glow" loading>Start Free</Button>
            </div>

            {/* Disabled State */}
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Disabled</span>
              <Button variant="glow" disabled>Start Free</Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE B: PUSH (3 layers: shadow, edge, front)                      */}
        {/* ================================================================= */}
        <section id="section-B" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#12264F] bg-amber-100 px-2.5 py-0.5 rounded border border-amber-300">
                STYLE B • 3D PUSHABLE BUTTON
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;push&rdquo; — 3-Layer Physical Bevel (Yellow & Navy)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Shadow layer, extruded bevel edge, and interactive front. Hover lifts 2px, click presses down with ultra-fast 60ms transition.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Study Resources Cards & Primary Actions</span>
            </div>
          </div>

          {/* Yellow Push Matrix */}
          <div className="mb-6">
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">
              Yellow Colorway (Default)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Default</span>
                <Button variant="push" color="yellow">Read Notes</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover</span>
                <Button variant="push" color="yellow" simulatedState="hover">Read Notes</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
                <Button variant="push" color="yellow" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                  Read Notes
                </Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Active (60ms)</span>
                <Button variant="push" color="yellow" simulatedState="active">Read Notes</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
                <Button variant="push" color="yellow" loading>Read Notes</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
                <Button variant="push" color="yellow" disabled>Read Notes</Button>
              </div>
            </div>
          </div>

          {/* Navy Push Matrix */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">
              Navy Colorway (color=&quot;navy&quot;)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Default</span>
                <Button variant="push" color="navy">Study Room</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover</span>
                <Button variant="push" color="navy" simulatedState="hover">Study Room</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
                <Button variant="push" color="navy" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                  Study Room
                </Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Active</span>
                <Button variant="push" color="navy" simulatedState="active">Study Room</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
                <Button variant="push" color="navy" loading>Study Room</Button>
              </div>
              <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
                <Button variant="push" color="navy" disabled>Study Room</Button>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE C: ARROW (Navy pill with yellow circle holding arrow)        */}
        {/* ================================================================= */}
        <section id="section-C" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-navy bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                STYLE C • DUAL-ELEMENT ARROW PILL
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;arrow&rdquo; — Navy Pill with Yellow Arrow Circle
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Pill lifts 2px and lightens on hover; yellow circle holding arrow tilts -45° and slides 3px. Sizes: md (44px) and sm.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">&ldquo;Explore All Notes →&rdquo; & Library Links</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Default (Size md)</span>
              <Button variant="arrow" size="md">Explore Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Default (Size sm)</span>
              <Button variant="arrow" size="sm">Explore Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover</span>
              <Button variant="arrow" simulatedState="hover">Explore Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
              <Button variant="arrow" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                Explore Notes
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
              <Button variant="arrow" loading>Explore Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
              <Button variant="arrow" disabled>Explore Notes</Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE D: SUBMIT (Morphing states: idle, loading, success, error)   */}
        {/* ================================================================= */}
        <section id="section-D" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-300">
                STYLE D • MORPHING SUBMIT BUTTON
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;submit&rdquo; — Self-Drawing Checkmark & Error Shake
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Fades label out, shows spinner while loading, morphs to #0E9F6E green with self-drawing SVG checkmark and &ldquo;Done&rdquo;, 2s auto-reset. Shake & red state for error.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Modals, Contact & Notice Board Request</span>
            </div>
          </div>

          {/* Interactive State Tester */}
          <div className="p-4 mb-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Interactive State:
              </span>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-white border border-slate-300 text-[#12264F]">
                status=&quot;{submitStatus}&quot;
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSubmitStatus("idle")}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Set Idle
              </button>
              <button
                type="button"
                onClick={() => setSubmitStatus("loading")}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Set Loading
              </button>
              <button
                type="button"
                onClick={() => setSubmitStatus("success")}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-800 hover:bg-emerald-200"
              >
                Set Success
              </button>
              <button
                type="button"
                onClick={() => setSubmitStatus("error")}
                className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-100 border border-rose-300 text-rose-800 hover:bg-rose-200"
              >
                Set Error
              </button>
              <button
                type="button"
                onClick={handleSimulateSubmit}
                className="px-3 py-1 text-xs font-bold rounded-lg bg-[#12264F] text-amber-300 hover:bg-[#1A3566]"
              >
                Simulate Flow →
              </button>
            </div>
          </div>

          {/* Matrix of Static / Controlled States */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Idle (Ready)</span>
              <Button variant="submit" status="idle">Submit Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Loading (aria-busy)</span>
              <Button variant="submit" status="loading">Submit Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Success (#0E9F6E & Check)</span>
              <Button variant="submit" status="success" successText="Done">Submit Notes</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Error (Red & Shake)</span>
              <Button variant="submit" status="error" errorText="Try Again">Submit Notes</Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE E: OUTLINE (White pill, 1.5px navy border, wiping navy fill) */}
        {/* ================================================================= */}
        <section id="section-E" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#12264F] bg-slate-100 px-2.5 py-0.5 rounded border border-slate-300">
                STYLE E • WIPING FILL OUTLINE
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;outline&rdquo; — 1.5px Inset Navy Border with Sweep
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                White pill with 1.5px navy border; on hover navy fill wipes in from the left (background-size transition) and text turns white.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Secondary Actions & Syllabus Dialogs</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Default</span>
              <Button variant="outline">View Syllabus</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover (Wipe)</span>
              <Button variant="outline" simulatedState="hover">View Syllabus</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
              <Button variant="outline" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                View Syllabus
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Active</span>
              <Button variant="outline" simulatedState="active">View Syllabus</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
              <Button variant="outline" loading>View Syllabus</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
              <Button variant="outline" disabled>View Syllabus</Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE F: GHOST (Text button with underline growing from left)      */}
        {/* ================================================================= */}
        <section id="section-F" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                STYLE F • EXPANDING UNDERLINE
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;ghost&rdquo; — Editorial Text Button
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                A clean text button with an underline that grows from the left on hover (scaleX 0 to 1). Zero container box clutter.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Header Navigation & Footer Links</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Default</span>
              <Button variant="ghost">Learn More</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover (Line)</span>
              <Button variant="ghost" simulatedState="hover">Learn More</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
              <Button variant="ghost" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                Learn More
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Active</span>
              <Button variant="ghost" simulatedState="active">Learn More</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
              <Button variant="ghost" loading>Learn More</Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
              <Button variant="ghost" disabled>Learn More</Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE G: SEGMENTED TABS                                            */}
        {/* ================================================================= */}
        <section id="section-G" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#12264F] bg-amber-100 px-2.5 py-0.5 rounded border border-amber-300">
                STYLE G • SLIDING PILL TAB CONTROL
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                SegmentedTabs — Accessible Sliding Thumb & Tablist
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Pill container (#EEF1F7, 4px padding) with a navy pill thumb that slides to the active tab via offsetLeft/offsetWidth measurement. Re-measures on resize and font load. Arrow-key navigation & mobile scrolling.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Semester & Category Switchers</span>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Live Interactive Tab Switcher (Arrow keys: ← → Home End)
              </span>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 overflow-x-auto">
                <SegmentedTabs
                  tabs={demoTabsList}
                  activeTab={demoTab}
                  onChange={setDemoTab}
                  ariaLabel="Semester selection"
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Selected Tab: <span className="font-bold text-[#12264F]">{demoTab}</span> (with count badge)
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE H: ICON (44px circle with hairline border)                   */}
        {/* ================================================================= */}
        <section id="section-H" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-slate-800 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200">
                STYLE H • 44PX TOUCH CIRCLE
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;icon&rdquo; — Hairline Border Circle with Lift & 6° Tilt
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                44px circle with hairline border; hover lifts 2px, deepens border, and icon scales 1.15 and tilts 6 degrees.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Close Buttons, Modals, Fullscreen, Search</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Default</span>
              <Button variant="icon" ariaLabel="Search notes">
                <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover (1.15x + 6°)</span>
              <Button variant="icon" simulatedState="hover" ariaLabel="Search notes">
                <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
              <Button variant="icon" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]" ariaLabel="Search notes">
                <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Dismiss Icon (✕)</span>
              <Button variant="icon" ariaLabel="Close dialog">
                <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Loading</span>
              <Button variant="icon" loading ariaLabel="Loading search" />
            </div>
            <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Disabled</span>
              <Button variant="icon" disabled ariaLabel="Search disabled">
                <svg className="w-5 h-5 text-current" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </Button>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* STYLE I: ARCADE (Big round red 3D button emitting hearts burst)    */}
        {/* ================================================================= */}
        <section id="section-I" className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="border-b border-slate-100 pb-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded border border-rose-300">
                STYLE I • FUN PAGES ONLY
              </span>
              <h2 className="text-2xl font-serif font-bold text-[#12264F] mt-2">
                &ldquo;arcade&rdquo; — Big Round Red 3D Button with Heart Burst
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Big round red 3D button (radial gradient, thick bottom edge, inner shadow) that presses down on active and emits a burst of small hearts.
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
              Target: <span className="text-[#12264F] font-bold">Support Us / Buy Chiya & Celebrations</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-center justify-items-center py-4">
            {/* Interactive Clickable Arcade Button */}
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200/80 w-full">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                Click for Heart Burst ❤️
              </span>
              <ArcadeButton ariaLabel="Support us with Chiya">CHIYA</ArcadeButton>
            </div>

            {/* Simulated Hover */}
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200/80 w-full">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Hover</span>
              <Button variant="arcade" simulatedState="hover">LOVE</Button>
            </div>

            {/* Focus Ring */}
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200/80 w-full">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Focus Ring</span>
              <Button variant="arcade" className="!outline-[3px] !outline-[#F5B82E] !outline-offset-[3px]">
                PLAY
              </Button>
            </div>

            {/* Active (Pressed) */}
            <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-slate-50 border border-slate-200/80 w-full">
              <span className="text-[11px] font-bold text-slate-500 uppercase">Simulated Active</span>
              <Button variant="arcade" simulatedState="active">PUSH</Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
