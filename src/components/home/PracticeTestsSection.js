"use client";

export default function PracticeTestsSection({ content }) {
  const sectionTitle = content?.title || "Practice tests";
  const badge = content?.badge || "Coming soon";
  const description =
    content?.description ||
    "Test yourself before the exam. Choose a subject and chapter, answer timed questions, and see your score with explanations.";
  const checklist =
    Array.isArray(content?.checklist) && content.checklist.length > 0
      ? content.checklist
      : [
          "Choose university, semester and subject",
          "Timed tests with instant results",
          "Explanation for every answer",
        ];
  const buttonText = content?.buttonText || "Coming soon";
  const mockup = content?.mockup || {};
  const subjectLabel = mockup.subjectLabel || "Business Statistics · Sem 2";
  const statusText = mockup.statusText || "Question 3 of 10 · 12:40";
  const questionText =
    mockup.questionText ||
    "Which measure of central tendency is most affected by extreme values?";
  const options =
    Array.isArray(mockup.options) && mockup.options.length > 0
      ? mockup.options
      : [
          { id: "A", text: "A. Mean" },
          { id: "B", text: "B. Median" },
          { id: "C", text: "C. Mode" },
        ];
  const hint = mockup.hint || "Practice tests coming soon";

  return (
    <section className="bg-practice-deep text-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Info & Action */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
                  {sectionTitle}
                </h2>
                <span className="bg-yellow/20 text-[#fde047] font-bold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wide border border-yellow/30">
                  {badge}
                </span>
              </div>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed max-w-xl">
                {description}
              </p>
            </div>

            {/* Checklist */}
            <ul className="space-y-2.5 text-sm sm:text-base text-white/90">
              {checklist.map((item, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="text-yellow font-extrabold text-base">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <span
                className="inline-flex items-center justify-center bg-yellow/30 text-yellow/60 font-bold text-sm px-6 py-3 rounded-xl shadow-md cursor-not-allowed select-none"
                aria-disabled="true"
              >
                {buttonText}
              </span>
            </div>
          </div>

          {/* Right Column: Quiz Preview Mockup Card */}
          <div className="lg:col-span-6">
            <div className="bg-white text-text-main rounded-2xl shadow-xl p-5 sm:p-6 border border-white/20">
              {/* Quiz Card Header */}
              <div className="flex items-center justify-between pb-4 border-b border-border text-xs sm:text-sm">
                <span className="font-semibold text-text-muted">
                  {subjectLabel}
                </span>
                <span className="font-medium text-practice flex items-center gap-1.5 bg-practice-light px-2.5 py-1 rounded-md">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {statusText}
                </span>
              </div>

              {/* Question Statement */}
              <div className="py-4">
                <p className="font-bold text-base sm:text-lg text-text-main leading-snug">
                  {questionText}
                </p>
              </div>

              {/* Multiple Choice Options (inert — no interaction) */}
              <div className="space-y-2.5">
                {options.map((option) => (
                  <div
                    key={option.id}
                    className="w-full text-left p-3.5 rounded-xl border text-sm font-medium border-border text-text-main bg-bg-light/50 select-none"
                    aria-hidden="true"
                  >
                    <span>{option.text}</span>
                  </div>
                ))}
              </div>

              {/* Coming soon overlay hint */}
              <div className="mt-4 p-3.5 rounded-xl bg-practice-light border border-practice/20 text-xs sm:text-sm text-practice leading-relaxed text-center">
                <p className="font-semibold">{hint}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
