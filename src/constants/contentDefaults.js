// src/constants/contentDefaults.js
// Verbatim defaults for editable content blocks across bbaeasynotes.
// Used when no saved content block exists in the database.

import { POPULAR_SUBJECTS, BBA_AT_A_GLANCE, BEFORE_YOU_START_FAQS } from "@/data/homeData";

export const DEFAULT_HERO_CONTENT = {
  title: "Everything You Need to Ace BBA, in One Place",
  subtitle:
    "Syllabus outlines, chapter notes, past questions, and model papers organized for TU, PU, KU, and Purbanchal University.",
  popularSubjects: [
    { label: "Financial Accounting", href: "/notes?search=Financial+Accounting" },
    { label: "Principles of Management", href: "/notes?search=Principles+of+Management" },
    { label: "Business Statistics", href: "/notes?search=Business+Statistics" },
    { label: "Marketing", href: "/notes?search=Marketing" },
  ],
  cards: [
    {
      id: "notes",
      title: "Chapter Notes",
      description: "Unit-by-unit concept breakdowns, formula sheets & numerical guides crafted for high GPA.",
      image: "/slide-welcome.jpg",
    },
    {
      id: "questions",
      title: "Past Papers & Solutions",
      description: "University board exam past questions and model papers organized by semester and subject.",
      image: "/slide-materials.jpg",
    },
    {
      id: "syllabus",
      title: "Syllabus & Exam Routines",
      description: "Accredited course outlines, credit hour weightings, and real-time university board exam schedules.",
      image: "/slide-announcement.jpg",
    },
    {
      id: "colleges",
      title: "Top Business Colleges",
      description: "Explore TU, PU, KU, and Purbanchal university BBA programs and study guides.",
      image: "/bba-careers.jpg",
    },
    {
      id: "results",
      title: "Board Results & Ledger",
      description: "Direct university board gateways and roll number verification for semester results across Nepal.",
      image: "/results-bg.jpg",
    },
  ],
};

export const DEFAULT_STUDY_RESOURCES_CONTENT = {
  tag: "Study Resources",
  title: "Real materials. Real results.",
  cards: [
    {
      id: "syllabus",
      title: "Syllabus",
      tag: "CURRICULUM & SCHEMES",
      headline: "Syllabus & Schemes",
      subhead: "Official University Course Outlines",
      quote:
        "Complete semester-wise course outlines, credit hour distributions, marking schemes, and subject objectives across TU, PU, KU, and PoU.",
      badges: ["All 8 Semesters", "Official Course Outlines", "Marking Schemes"],
      image: "/real-syllabus.jpg",
      imageBadgeTitle: "Syllabus Archive",
      imageBadgeSubtitle: "4 Universities Covered",
      href: "/resources?type=syllabus",
      cta: "Explore Syllabus",
    },
    {
      id: "notes",
      title: "Chapter Notes",
      tag: "EXAM PREPARATION",
      headline: "Chapter Notes",
      subhead: "Handcrafted Summaries & Numericals",
      quote:
        "Unit-by-unit concept breakdowns, formula sheets, and numerical step-by-step solutions organized clearly for exam preparation.",
      badges: ["Organized by semester", "Free to read"],
      image: "/real-notes.jpg",
      imageBadgeTitle: "Chapter Summaries",
      imageBadgeSubtitle: "Exam Ready Notes",
      href: "/resources?type=notes",
      cta: "Read Chapter Notes",
    },
    {
      id: "questions",
      title: "Past Questions",
      tag: "QUESTION BANK",
      headline: "Past Questions",
      subhead: "Board Exam Question Archive",
      quote:
        "Authentic board question papers organized by semester and subject, highlighting frequently repeated questions and high-weightage topics.",
      badges: ["Organized by semester", "Free to read"],
      image: "/real-questions.jpg",
      imageBadgeTitle: "Question Archive",
      imageBadgeSubtitle: "Past Board Exam Papers",
      href: "/resources?type=past_paper",
      cta: "Solve Past Papers",
    },
    {
      id: "papers",
      title: "Model Papers",
      tag: "MOCK TESTING",
      headline: "Model Papers",
      subhead: "Mock Exams & Predictions",
      quote:
        "Full-length mock exam papers modeled on recent board question patterns with strict time allocations and marking schemes for self-assessment.",
      badges: ["Exam Pattern 2026", "Time Allocation Guide", "Predicted Sets"],
      image: "/real-papers.jpg",
      imageBadgeTitle: "Model Sets",
      imageBadgeSubtitle: "Timed Mock Tests",
      href: "/resources?type=model_paper",
      cta: "Practice Model Papers",
    },
    {
      id: "results",
      title: "Exam Results",
      tag: "RESULTS HUB",
      headline: "Live Board Results",
      subhead: "Direct Result Portals & Marksheets",
      quote:
        "Real-time board examination results, grade sheet lookups, re-totaling procedures, and semester result notifications in one central hub.",
      badges: ["TU Result Ledger", "PU Online Grades", "Instant Notifications"],
      image: "/real-results.jpg",
      imageBadgeTitle: "Results Hub",
      imageBadgeSubtitle: "Instant University Portals",
      href: "/results",
      cta: "Check Exam Results",
    },
  ],
};

export const DEFAULT_BBA_GLANCE_CONTENT = {
  heading: "BBA at a glance",
  description:
    "A dynamic program that builds business knowledge, leadership skills and prepares you for a successful career in the corporate world.",
  image: "/bba-3d-asset.png",
  items: [
    {
      key: "duration",
      label: "Duration",
      subtitle: "4 Years (8 Semesters)",
      description: "",
      icon: "calendar",
      href: "/about-bba#duration",
      hasActionArrow: false,
    },
    {
      key: "subjects",
      label: "Subjects",
      subtitle: "Core + Electives",
      description: "Finance, Marketing, HR, Management and more.",
      icon: "book",
      href: "/about-bba#specializations",
      hasActionArrow: false,
    },
    {
      key: "careers",
      label: "Career Opportunities",
      subtitle: "Banking, Marketing, Consulting, Entrepreneurship and beyond.",
      description: "",
      icon: "briefcase",
      href: "/about-bba#careers",
      hasActionArrow: false,
    },
    {
      key: "next-step",
      label: "Next Step",
      subtitle: "Build your career with a BBA degree.",
      description: "",
      icon: "trend",
      href: "/universities",
      hasActionArrow: true,
    },
  ],
};

export const DEFAULT_BEFORE_YOU_START_CONTENT = {
  tag: "Essential Guidance",
  heading: "Before you start BBA",
  subheading: "Real advice from seniors who've been there. What they don't tell you on orientation day.",
  showcaseSlides: [
    {
      id: "1",
      tag: "Nepal's Student-First Hub",
      badgeColor: "bg-amber-100/90 text-amber-900 border-amber-300",
      title: "Everything BBA Under One Roof",
      description: "Curated semester chapter summaries, TU board paper solutions, and syllabus routines without paywalls or subscriptions.",
      stats: "4 Major Boards · Free Access",
      accentImage: "/tu-campus.jpg",
      accentLabel: "TU & Affiliated Colleges",
    },
    {
      id: "2",
      tag: "Exam Ready 2026",
      badgeColor: "bg-rose-100/90 text-rose-900 border-rose-300",
      title: "Past Papers & Numerical Solutions",
      description: "Past board questions and study notes across accounting, statistics, and finance organized by semester.",
      stats: "By Semester · Instant PDF",
      accentImage: "/images/creator/creator-notes.jpg",
      accentLabel: "Chapter Notes & Numericals",
    },
    {
      id: "3",
      tag: "Distraction-Free Learning",
      badgeColor: "bg-blue-100/90 text-blue-900 border-blue-300",
      title: "One-Click Offline Mobile PDFs",
      description: "Read smoothly in your browser or download complete chapter packs to your phone for zero-data revision anywhere.",
      stats: "Works on mobile · Zero Popups",
      accentImage: "/pu-campus.jpg",
      accentLabel: "Pokhara University & Colleges",
    },
  ],
  faqs: [
    {
      id: "1",
      qNum: "Q1",
      theme: "red",
      tag: "Access & Pricing",
      studentQuery: "Hey BBA Easy Notes, is all the study material really 100% free to use?",
      question: "Is all study material completely free to use?",
      answer:
        "Yes, 100% free! Every chapter note, past question paper, model question, and semester syllabus on BBA Easy Notes is openly accessible with no paywalls or mandatory subscriptions.",
      highlights: ["Zero Paywalls", "No Credit Card Needed", "Open Access Across Nepal"],
    },
    {
      id: "2",
      qNum: "Q2",
      theme: "blue",
      tag: "University Coverage",
      studentQuery: "Which universities are covered on this platform? Can I find my specific syllabus?",
      question: "Which universities are covered on this platform?",
      answer:
        "We provide dedicated semester course materials tailored specifically for Tribhuvan University (TU), Pokhara University (PU), Kathmandu University (KU), and Purbanchal University (PU-East).",
      highlights: ["Tribhuvan University", "Pokhara University", "Kathmandu University", "Purbanchal University"],
    },
    {
      id: "3",
      qNum: "Q3",
      theme: "red",
      tag: "Syllabus Updates",
      studentQuery: "Are the notes and past papers updated for the latest 2026 academic year?",
      question: "Are the notes and past papers updated for 2026?",
      answer:
        "Yes. Materials are regularly reviewed and updated in accordance with current semester routines, newly revised syllabuses, and recent university board exam patterns.",
      highlights: ["2026 Board Patterns", "Revised Syllabus Aligned", "Regularly Updated"],
    },
    {
      id: "4",
      qNum: "Q4",
      theme: "blue",
      tag: "Offline Study",
      studentQuery: "Can I download notes and question banks to study offline when I don't have internet?",
      question: "Can I download notes and question banks offline?",
      answer:
        "Absolutely. You can view all notes directly in your browser or download PDFs to study offline on your smartphone, tablet, or laptop anytime without an active internet connection.",
      highlights: ["One-Click PDF Download", "Mobile & Tablet Friendly", "Zero Data Usage Offline"],
    },
    {
      id: "5",
      qNum: "Q5",
      theme: "red",
      tag: "Content Review",
      studentQuery: "How are the study materials reviewed before they appear on the site?",
      question: "How are the study materials reviewed?",
      answer:
        "Notes and shared resources are reviewed before they are published so students can read clean, semester-aligned materials without clutter.",
      highlights: ["Reviewed Before Publishing", "Organized by Semester", "Free to Read"],
    },
  ],
};

export const DEFAULT_ABOUT_CONTENT = {
  heading: "Built by a Student, for BBA Students Across Nepal",
  subheading: "No paywalls. No forced logins. Just pure, clean study notes and board solutions.",
  stats: [
    { number: "8", label: "Semesters Organized Clearly" },
    { number: "100%", label: "Free & Open Access for Students" },
    { number: "1", label: "Solo Developer & Creator Vision" },
    { number: "0", label: "Distracting Popups or Paid Paywalls" },
  ],
  philosophies: [
    {
      icon: "/images/about/creator-pillar-1.svg",
      title: "Radical Student-First Focus",
      subtitle: "Built by a Student for Students",
      description:
        "Every semester outline, model answer, and study guide is hand-curated to bring clarity to exam preparation. We measure our impact solely by how much academic stress we remove.",
    },
    {
      icon: "/images/about/creator-pillar-2.svg",
      title: "Zero Friction & Clutter-Free",
      subtitle: "Pure Learning, No Distractions",
      description:
        "No forced signups to view a single note, no intrusive ad popups, and no paywalls. We believe modern academic tools should be as clean and dignified as a quiet university library.",
    },
    {
      icon: "/images/about/creator-pillar-3.svg",
      title: "Curricular Rigor Across Nepal",
      subtitle: "TU, PU, KU & Purbanchal Aligned",
      description:
        "Syllabus structures in Nepal differ markedly between universities. We map materials specifically to each university's grading schemes, question weights, and case study requirements.",
    },
    {
      icon: "/images/about/creator-pillar-4.svg",
      title: "Independent Craftsmanship",
      subtitle: "Engineered with Precision",
      description:
        "Single-handedly designed and coded using Next.js, Tailwind CSS, and cloud architecture to ensure lightning-fast note loading, even on modest 3G/4G connections across Nepal.",
    },
  ],
  policies: [
    {
      number: "01",
      title: "Intellectual Property & Design Copyright",
      subtitle: "Original Architecture & Feature Rights",
      summary:
        "All visual designs, UI/UX interaction models, frontend layouts, custom graphics, and software features on BBA Easy Notes are the exclusive intellectual property of the creator and protected under the Copyright Act of Nepal and international treaties.",
      clauses: [
        "Unauthorized copying, cloning, scraping, or commercial republication of this site's design, code, or features is strictly prohibited.",
        "Any entity, individual, or competing platform found plagiarizing the layout, branding, or feature set will face immediate formal cease-and-desist enforcement and civil/criminal legal action in appropriate courts.",
        "Educational fair-use for personal study is permitted, but automated data extraction or mass mirroring without written consent is strictly barred.",
      ],
    },
    {
      number: "02",
      title: "File Upload Standards & Abuse Penalties",
      subtitle: "Zero-Tolerance Repository Integrity",
      summary:
        "BBA Easy Notes is built as a trusted sanctuary for genuine study materials. All community submissions and file uploads are strictly monitored and logged for security and authenticity.",
      clauses: [
        "Users are strictly prohibited from uploading unwanted, irrelevant, copyrighted textbook piracy, promotional spam, adult content, or files containing malicious scripts, viruses, or spyware.",
        "Any user found uploading unauthorized or malicious files will face immediate and permanent account termination, IP-range bans, and forfeiture of all platform privileges.",
        "Severe abuse, malicious hacking attempts, or harmful content dissemination will be reported directly to Nepal Police Cyber Bureau and law enforcement agencies for formal prosecution under the Electronic Transactions Act (Cyber Law).",
      ],
    },
    {
      number: "03",
      title: "User Reviews & Content Usage License",
      subtitle: "Permission for Community Testimonials",
      summary:
        "We celebrate our community of scholars and value student feedback, notes suggestions, ratings, and course reviews to make the platform better for incoming semesters.",
      clauses: [
        "By submitting reviews, ratings, study notes, or feedback on BBA Easy Notes, the user grants the platform a non-exclusive, perpetual, royalty-free license to use, display, publish, and showcase such reviews and suggestions across our digital properties.",
        "This allows us to feature authentic student testimonials, highlight top student contributors, and display transparent feedback to help fellow BBA students make informed choices.",
        "Users retain moral authorship of their constructive contributions while ensuring the platform can utilize reviews to enhance community credibility.",
      ],
    },
    {
      number: "04",
      title: "User Agreement on Profile & Information Usage",
      subtitle: "Consent to Utilize User & Profile Details",
      summary:
        "By accessing BBA Easy Notes, creating an account, or submitting personal details, the user expressly agrees and consents to the platform utilizing their provided information as required for core site functionality, profile presentation, and service operations.",
      clauses: [
        "The user explicitly authorizes BBA Easy Notes to store, process, and utilize provided user information—including full name, avatar/profile pictures, college or campus affiliation, semester level, university enrollment, bio, and study preferences—as needed to power user profiles, leaderboards, and personalized learning feeds.",
        "The user agrees that platform interactions such as study bookmarks, note ratings, uploaded notes, and public comments may be associated with their profile and displayed across relevant pages as deemed necessary by the site.",
        "The user confirms that all profile details provided are accurate and that the site reserves the right to use aggregate, anonymized usage insights to improve notes discovery and maintain system performance.",
      ],
    },
    {
      number: "05",
      title: "Privacy Commitment & Student Confidentiality",
      subtitle: "Transparent and Secure Data Handling",
      summary:
        "We respect user privacy and operate under strict data minimization principles. Personal study data is never monetized or sold to third-party academic brokers.",
      clauses: [
        "User account records and session tokens are strictly encrypted using industry standard protocols.",
        "Analytics collection is completely anonymized and strictly used to optimize server response times and popular search results.",
        "Users may request full deletion of their uploaded drafts and registered profile at any time.",
      ],
    },
  ],
};

export const DEFAULT_CTA_CONTENT = {
  title: "Start studying smarter today",
  subtitle: "Pick your university to get study material right away.",
  primaryCta: {
    label: "Choose university",
    href: "/universities",
  },
  secondaryCta: {
    label: "Join Telegram group",
    href: "https://t.me/bbaeasynotes",
  },
};

export const DEFAULT_PRACTICE_TESTS_CONTENT = {
  title: "Practice tests",
  badge: "Coming soon",
  description:
    "Test yourself before the exam. Choose a subject and chapter, answer timed questions, and see your score with explanations.",
  checklist: [
    "Choose university, semester and subject",
    "Timed tests with instant results",
    "Explanation for every answer",
  ],
  buttonText: "Coming soon",
  mockup: {
    subjectLabel: "Business Statistics · Sem 2",
    statusText: "Question 3 of 10 · 12:40",
    questionText: "Which measure of central tendency is most affected by extreme values?",
    options: [
      { id: "A", text: "A. Mean" },
      { id: "B", text: "B. Median" },
      { id: "C", text: "C. Mode" },
    ],
    hint: "Practice tests coming soon",
  },
};

export const DEFAULT_FOOTER_CONTENT = {
  mission:
    "From syllabus outlines to unit-by-unit concept breakdowns and past board papers. BBA Easy Notes is crafted to give every BBA student in Nepal the cleanest, most accessible study sanctuary.",
  locationLines: [
    "Bagbazar & Putalisadak, Kathmandu",
    "Bagmati Province, Nepal",
  ],
  phone: "(+977) 980-0000000",
  linkGroups: [
    {
      title: "STUDY",
      links: [
        { name: "Chapter Notes", href: "/notes", opensNoticeBoard: false },
        { name: "Syllabus Outlines", href: "/resources?type=syllabus", opensNoticeBoard: false },
        { name: "Past Question Papers", href: "/resources?type=past_paper", opensNoticeBoard: false },
        { name: "Model Question Papers", href: "/resources?type=model_paper", opensNoticeBoard: false },
        { name: "Textbooks & References", href: "/books", opensNoticeBoard: false },
      ],
    },
    {
      title: "UNIVERSITIES",
      links: [
        { name: "Tribhuvan University (TU)", href: "/universities/tu", opensNoticeBoard: false },
        { name: "Pokhara University (PU)", href: "/universities/pu", opensNoticeBoard: false },
        { name: "Kathmandu University (KU)", href: "/universities/ku", opensNoticeBoard: false },
        { name: "Purbanchal University", href: "/universities/purbanchal", opensNoticeBoard: false },
      ],
    },
    {
      title: "EXPLORE",
      links: [
        { name: "All Universities", href: "/universities", opensNoticeBoard: false },
        { name: "Notice Board", href: "/#notice-board", opensNoticeBoard: true },
        { name: "BBA Program Overview", href: "/about-bba", opensNoticeBoard: false },
        { name: "About Us & Story", href: "/about-us", opensNoticeBoard: false },
      ],
    },
  ],
  legalLinks: [
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Use", href: "/terms" },
    { name: "Copyright & DMCA Report", href: "/copyright" },
  ],
  copyright: "BBA Easy Notes. Handcrafted for BBA Students across Nepal.",
};

export const DEFAULT_BBA_INFO_CONTENT = {
  heading: "What is BBA and why is it Nepal's most sought-after business degree?",
  subheading: "A comprehensive guide to course structure, semester cadence, and career pathways in Nepal.",
  paragraphs: [
    "The Bachelor of Business Administration (BBA) is a 4-year, 8-semester professional undergraduate degree designed to develop executive managerial competence, financial acumen, and strategic problem-solving abilities. Unlike conventional annual programs, BBA operates on a rigorous semester system that blends academic theory with practical case studies, business simulations, term papers, corporate presentations, and a compulsory capstone internship defense.",
    "In the context of Nepal, BBA has emerged as the premier gateway into the corporate world. Nepal's rapidly growing commercial banking network ('A' Class banks), booming fintech landscape (eSewa, Khalti, IME Pay), telecommunication leaders (Ncell, NTC), FMCG conglomerates (Unilever Nepal, Surya Nepal, Chaudhary Group), and rising startup ecosystem heavily recruit BBA graduates for their communication confidence, analytical mindset, and day-one workplace readiness.",
    "Beyond immediate corporate placement, the BBA degree provides an international academic foundation. Graduates possess the exact credit-hour standards (120–126 credits) required for premier global Master of Business Administration (MBA) and specialized Master of Science (MS) programs across top universities in Nepal, the US, the UK, Canada, Australia, and Europe.",
  ],
  highlights: [
    {
      title: "Case-Study Methodology",
      category: "Practical Learning",
      description: "Direct analysis of real-world business challenges from Harvard, Asian, and local Nepali enterprises.",
    },
    {
      title: "Corporate Internships",
      category: "Industry Immersion",
      description: "Mandatory 6-8 weeks placement with graded defense in leading commercial banks, fintechs, or MNCs.",
    },
    {
      title: "Curricular Agility",
      category: "Modern Skills",
      description: "Dynamic syllabus modules covering digital marketing, financial modeling, and business analytics.",
    },
    {
      title: "Global Recognition",
      category: "Academic Pathways",
      description: "Fully accredited 120+ credit framework accepted by premier universities worldwide for MBA entry.",
    },
  ],
};

export const CONTENT_DEFAULTS_MAP = {
  hero: DEFAULT_HERO_CONTENT,
  "content.hero": DEFAULT_HERO_CONTENT,
  studyResources: DEFAULT_STUDY_RESOURCES_CONTENT,
  "content.studyResources": DEFAULT_STUDY_RESOURCES_CONTENT,
  bbaGlance: DEFAULT_BBA_GLANCE_CONTENT,
  "content.bbaGlance": DEFAULT_BBA_GLANCE_CONTENT,
  beforeYouStart: DEFAULT_BEFORE_YOU_START_CONTENT,
  "content.beforeYouStart": DEFAULT_BEFORE_YOU_START_CONTENT,
  about: DEFAULT_ABOUT_CONTENT,
  "content.about": DEFAULT_ABOUT_CONTENT,
  cta: DEFAULT_CTA_CONTENT,
  "content.cta": DEFAULT_CTA_CONTENT,
  practiceTests: DEFAULT_PRACTICE_TESTS_CONTENT,
  "content.practiceTests": DEFAULT_PRACTICE_TESTS_CONTENT,
  footer: DEFAULT_FOOTER_CONTENT,
  "content.footer": DEFAULT_FOOTER_CONTENT,
  bbaInfo: DEFAULT_BBA_INFO_CONTENT,
  "content.bbaInfo": DEFAULT_BBA_INFO_CONTENT,
};
