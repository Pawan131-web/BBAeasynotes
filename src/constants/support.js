// src/constants/support.js
// Support & contribution configuration for /support ("A Little Support Can Build a Bigger Study World").
// Verified payment credentials, humorous educational tiers, milestones, personality quiz, and student roasts.
// QR code assets and 3D clay tokens are stored in frontend/public/support/.

export const SUPPORT_METHODS = [
  {
    id: "esewa",
    label: "eSewa",
    qrSrc: "/support/esewa-qr-code.png",
    fullCardSrc: "/support/esewa-qr.jpg",
    accountName: "Pawan Rimal",
    accountId: "9806640515",
    color: "#60BB46",
    badge: "Popular in Nepal",
    instruction: "Open eSewa app → Tap Scan & Pay → Scan the QR code or send to 9806640515.",
  },
  {
    id: "khalti",
    label: "Khalti",
    qrSrc: "/support/khalti-qr-code.png",
    fullCardSrc: "/support/khalti-qr.png",
    accountName: "Pawan Rimal",
    accountId: "9806640515",
    color: "#5D2E8E",
    badge: "Instant Khalti Pay",
    instruction: "Open Khalti app → Tap Scan & Pay → Scan the QR code or send to 9806640515.",
  },
  {
    id: "bank",
    label: "Siddhartha Bank",
    qrSrc: "/support/bank-qr-code.png",
    fullCardSrc: "/support/bank-qr.png",
    accountName: "PAWAN RIMAL",
    accountId: "55502604522",
    bankName: "Siddhartha Bank",
    accountType: "SIDDHARTHA GEN - Z SAVING ACCOUNT",
    color: "#F59E0B",
    badge: "Fonepay / Direct Bank",
    instruction: "Use any mobile banking app or Fonepay to scan the QR code or transfer to Account No. 55502604522.",
  },
];

export const SUPPORT_TIERS = [
  {
    id: "coffee",
    name: "Chiya Sponsor",
    subtitle: "Late-Night Cramming Fuel",
    amountNpr: 50,
    icon: "☕",
    clayImage: "/support/clay-coffee-token.jpg",
    objectName: "Hot Chiya & Cinnamon Biscuit",
    tagline: "Late-Night Note Digitizing Fuel",
    humor: "System reboot successful. Coffee injected directly into the dev's bloodstream! ☕",
    impact: "Fuels 3 hours of late-night note digitizing, formula LaTeX styling, and zero-caffeine crash protection.",
    energyBoost: 25,
    badge: "Student Favorite",
    accentColor: "#D97706",
  },
  {
    id: "noodles",
    name: "Noodle Sponsor",
    subtitle: "Emergency Survival Pack",
    amountNpr: 100,
    icon: "🍜",
    clayImage: "/support/clay-noodle-token.jpg",
    objectName: "Midnight Wai-Wai Noodles",
    tagline: "Emergency Survival Protocol",
    humor: "Emergency survival protocol activated! Raw noodles crushed, seasoning poured. Ready to code! 🍜",
    impact: "Powers transcribing 2 full chapters of Financial Accounting without fainting from hunger.",
    energyBoost: 50,
    badge: "Campus Classic",
    accentColor: "#059669",
  },
  {
    id: "pizza",
    name: "Pizza Sponsor",
    subtitle: "Developer Happiness +200%",
    amountNpr: 250,
    icon: "🍕",
    clayImage: "/support/clay-pizza-token.jpg",
    objectName: "Crispy Cheese Pizza Slice",
    tagline: "Developer Happiness Booster",
    humor: "Developer happiness increased by 200%! Dopamine levels optimal, bugs obliterated! 🍕",
    impact: "Sponsors a deep refactor of the 3D book library and speeds up reader page loading by 40%.",
    energyBoost: 75,
    badge: "Brainpower Pack",
    accentColor: "#E11D48",
  },
  {
    id: "legendary",
    name: "Legendary Supporter",
    subtitle: "Exam Week Server Shield",
    amountNpr: 500,
    icon: "👑",
    clayImage: null, // Custom 3D crown vignette
    objectName: "Golden Server Armor",
    tagline: "Campus Legend Tier",
    humor: "A student deity has appeared! The servers are protected by legendary divine cloud armor! 🛡️",
    impact: "Funds high-bandwidth server capacity so 10,000 students can download past papers at 11:59 PM without crashes.",
    energyBoost: 100,
    badge: "Hall of Fame",
    accentColor: "#4F46E5",
  },
];

export const WORLD_MILESTONES = [
  {
    level: 1,
    stageCode: "STAGE 01",
    title: "Power the Server Core",
    tag: "99.9% UPTIME ACTIVE",
    status: "Live & Maintained 24/7",
    icon: "⚡",
    description: "Keep high-speed NVMe cloud hosting running smoothly with zero downtime during peak Tribhuvan University exam weeks.",
    metrics: "10,000+ monthly notes served with 0 crashes",
    dioramaFocus: "Server blade chassis illuminated with pulsing green/cyan telemetry LEDs.",
  },
  {
    level: 2,
    stageCode: "STAGE 02",
    title: "The Infinite Library",
    tag: "80+ NOTES DIGITIZED",
    status: "In Active Progress",
    icon: "📚",
    description: "Transcribing physical syllabus books into clean, mobile-responsive markdown with LaTeX equations and verified diagrams.",
    metrics: "Semester 1 to 8 subjects being compiled and verified",
    dioramaFocus: "Hardcover textbook towers with gold foil spines and bookmark ribbons.",
  },
  {
    level: 3,
    stageCode: "STAGE 03",
    title: "The Student Workshop",
    tag: "BUILDING NOW",
    status: "Under Construction",
    icon: "🛠️",
    description: "Building interactive past-question solvers, TU board question bank index, and offline PDF export tools.",
    metrics: "Community question bank and solutions index in development",
    dioramaFocus: "Dual monitors and extended blueprint drafts on the developer desk.",
  },
  {
    level: 4,
    stageCode: "STAGE 04",
    title: "All-Nepal Campus Gateway",
    tag: "NEXT HORIZON",
    status: "Future Roadmap",
    icon: "🚀",
    description: "Expand to cover every business faculty across Nepal: Tribhuvan, Pokhara, Purbanchal, and Kathmandu University.",
    metrics: "Aiming to cover every BBA university across Nepal",
    dioramaFocus: "Miniature universe expands with satellite relays and campus pavilions.",
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "The exam is tomorrow morning at 7:00 AM. What are you doing at 11:30 PM tonight?",
    options: [
      {
        text: "Downloading 43 PDF notes on Telegram that I will open for exactly 4 seconds each.",
        archetype: "pdf_hoarder",
        points: { pdf_hoarder: 3, last_minute: 1 },
      },
      {
        text: "Googling the syllabus for the first time to find out what subject I'm actually studying.",
        archetype: "archaeologist",
        points: { archaeologist: 3, last_minute: 2 },
      },
      {
        text: "Highlighting every single line in my photocopy book with neon yellow marker. Everything is important.",
        archetype: "highlighter",
        points: { highlighter: 3 },
      },
      {
        text: "Sitting at the local chiya pasal discussing the macroeconomic downfall of Wall Street instead of studying.",
        archetype: "philosopher",
        points: { philosopher: 3 },
      },
    ],
  },
  {
    id: 2,
    question: "How do you prepare for the numerical questions in Business Finance / Account?",
    options: [
      {
        text: "I memorize the cash flow balance sheet like it's a sacred mantra and pray the numbers match.",
        archetype: "last_minute",
        points: { last_minute: 3, pdf_hoarder: 1 },
      },
      {
        text: "I highlight debit in blue, credit in green, and total in gold. The art is my study.",
        archetype: "highlighter",
        points: { highlighter: 3 },
      },
      {
        text: "I search for the 2079 board model question solution 45 minutes before entering the exam hall.",
        archetype: "archaeologist",
        points: { archaeologist: 3 },
      },
      {
        text: "I debate whether accounting is even ethically compatible with human existence over tea.",
        archetype: "philosopher",
        points: { philosopher: 3 },
      },
    ],
  },
  {
    id: 3,
    question: "What is your primary study weapon during exam week?",
    options: [
      {
        text: "A 2GB phone storage warning because of 800 screenshots of whiteboard notes from 2024.",
        archetype: "pdf_hoarder",
        points: { pdf_hoarder: 3 },
      },
      {
        text: "Three cups of strong Nepali chiya, pure unadulterated panic, and sheer divine willpower.",
        archetype: "last_minute",
        points: { last_minute: 3, philosopher: 1 },
      },
      {
        text: "Four different colored Stabilo highlighters, post-it tabs, and scented correction tape.",
        archetype: "highlighter",
        points: { highlighter: 3 },
      },
      {
        text: "Deep intellectual discussions with classmates about why the professor set such a philosophical question.",
        archetype: "philosopher",
        points: { philosopher: 3 },
      },
    ],
  },
  {
    id: 4,
    question: "When you finally open BBA Easy Notes, what is your genuine reaction?",
    options: [
      {
        text: "'Thank God, everything is in one clean place without 50 popups and Telegram spam.'",
        archetype: "pdf_hoarder",
        points: { pdf_hoarder: 2, last_minute: 2 },
      },
      {
        text: "'Wait... this summary is only 4 pages? I can learn this entire unit in 30 minutes!'",
        archetype: "last_minute",
        points: { last_minute: 3 },
      },
      {
        text: "'The typography and layout are so clean, I might not even need to highlight it (but I will).'",
        archetype: "highlighter",
        points: { highlighter: 2 },
      },
      {
        text: "'This platform is a masterclass in student solidarity. I must buy the developer a chiya.'",
        archetype: "philosopher",
        points: { philosopher: 3 },
      },
    ],
  },
];

export const STUDENT_ARCHETYPES = {
  pdf_hoarder: {
    title: "The 3 AM PDF Hoarder",
    emoji: "🗂️",
    badge: "Digital Collector Supreme",
    quote: "“I haven't read any of these 74 PDFs, but possessing them brings my soul peace.”",
    description:
      "You have notes from colleges you've never visited, handwritten slides from 2018, and 12 WhatsApp groups on mute. You believe knowledge enters your brain through passive file storage osmosis. You somehow pass every semester by reading BBA Easy Notes 2 hours before the bell.",
    superpower: "Can locate a 2076 past paper solution in 3 seconds flat across 8 cloud drives.",
    recommendedFuel: "Chiya Sponsor (NPR 50)",
    fuelTierId: "coffee",
  },
  archaeologist: {
    title: "The Syllabus Archaeologist",
    emoji: "🧭",
    badge: "Coursework Explorer",
    quote: "“Wait, the subject code changed in 2022? Nobody told me we had Unit 5!”",
    description:
      "You spend the first 3 months of the semester enjoying university life, only to excavate the official curriculum guide 48 hours before the exam. Once you know what's on the test, your hyperfocus kicks in and you absorb entire semesters at supersonic speed.",
    superpower: "Uncanny ability to figure out exactly which 3 questions the professor will copy from past papers.",
    recommendedFuel: "Noodle Sponsor (NPR 100)",
    fuelTierId: "noodles",
  },
  highlighter: {
    title: "The Highlighting Michelangelo",
    emoji: "🖍️",
    badge: "Aesthetic Academic",
    quote: "“If the entire page is glowing neon yellow, then the entire page is important.”",
    description:
      "Your notes look like a high-end contemporary art gallery. You own 8 pastel highlighters, dual-tip calligraphy pens, and color-coded tab dividers. Your friends borrow your notes not just to study, but to appreciate the visual harmony of your summary sheets.",
    superpower: "Can turn a boring 50-page organizational behavior chapter into an aesthetically pleasing masterpiece.",
    recommendedFuel: "Pizza Sponsor (NPR 250)",
    fuelTierId: "pizza",
  },
  philosopher: {
    title: "The Chiya-Pasaal Philosopher",
    emoji: "☕",
    badge: "Campus Intellectual",
    quote: "“Before we study marketing strategy, let us contemplate why marketing exists in the cosmos.”",
    description:
      "You take 15-minute study sessions and reward yourself with a 2-hour deep political and economic debate at the tea stall near college. You understand business concepts conceptually better than anyone, provided someone else writes the numerical formulas for you.",
    superpower: "Can expand a 2-mark definition into a 15-mark philosophical essay that stuns the board examiner.",
    recommendedFuel: "Chiya Sponsor (NPR 50)",
    fuelTierId: "coffee",
  },
  last_minute: {
    title: "The Last-Minute Miracle Worker",
    emoji: "⚡",
    badge: "Adrenaline Scholar",
    quote: "“Pressure doesn't break me; it synthesizes 4 months of syllabus in 5 hours.”",
    description:
      "Normal humans study over 16 weeks. You achieve peak enlightenment between 1:00 AM and 6:00 AM on exam day, fueled by cold water, instant noodles, and BBA Easy Notes summary pages. You walk out of the exam hall whispering 'I might actually get an A-'.",
    superpower: "10x brain overclock speed when the clock strikes 2:30 AM before test day.",
    recommendedFuel: "Legendary Supporter (NPR 500+)",
    fuelTierId: "legendary",
  },
};

export const STUDENT_ROASTS = [
  "You downloaded 14 different handwritten PDF notes for Business Communication and you're still going to study from Wikipedia at 4 AM.",
  "Your phone storage is 90% full of blurry photos of other people's homework that you have never once zoomed in to read.",
  "You bought a 400-rupee highlighter pack just to highlight the headings that were already printed in bold.",
  "You've been 'taking a 5-minute break' to scroll Instagram since 8:15 PM. It is now 11:42 PM.",
  "Your financial accounting balance sheet has never matched on the first attempt in your entire university career.",
  "You tell yourself 'I'll wake up at 4:30 AM fresh and study the remaining 3 chapters.' We both know that alarm is getting snoozed until 6:45 AM.",
  "You have 3 separate WhatsApp groups named 'BBA Exam Prep 📚' and every single one of them is just sharing memes and sticker packs.",
  "You've rewritten your study timetable 6 times with color markers instead of actually studying the first subject.",
  "You consider watching a 12-minute YouTube summary on 1.75x speed as fulfilling your semester academic quota.",
  "You have never read Unit 1 of Principles of Management because 'it's too easy', and you've never read Unit 5 because 'it won't come in the exam.'",
  "You tell your parents you're doing 'group study' at your friend's room when everyone has been playing FIFA for 4 hours.",
  "You know the exact canteen price of aloo paratha and chiya across three different colleges, but you don't know the full name of your macroeconomics professor.",
];

export const COMMUNITY_SUPPORTERS = [
  { name: "Aarav Sharma", college: "Apex College", note: "BBA Easy Notes saved my 3rd semester Finance exam! Hot chiya on me.", tag: "Chiya Hero" },
  { name: "Sneha Shrestha", college: "Shanker Dev Campus", note: "Finally a website without annoying popup ads and scam links. Keep rocking!", tag: "Campus Legend" },
  { name: "Rohan KC", college: "NCC", note: "The formula cheatsheets are pure gold. Proud to support Pawan and the team.", tag: "Noodle Patron" },
  { name: "Pooja Gurung", college: "Kathmandu Model College", note: "Downloaded past papers at 2 AM with zero server lag. Legend status!", tag: "Night Owl" },
  { name: "Bikash Thapa", college: "Prime College", note: "Noodle sponsor sent! Keep making life easy for TU students brother.", tag: "Semester Savior" },
  { name: "Anjali Adhikari", college: "SAIM College", note: "Cleanest educational site in Nepal. Much love from Pokhara!", tag: "Study Pioneer" },
];

export const TRANSPARENT_METRICS = [
  {
    value: "100%",
    label: "Free Education",
    detail: "Zero paywalls, zero locked PDFs, free for all university students in Nepal.",
  },
  {
    value: "0",
    label: "Shady Popups",
    detail: "We refuse to flood your exam study sessions with annoying ads or crypto scripts.",
  },
  {
    value: "10,000+",
    label: "Active Students",
    detail: "Downloading verified past papers and summary chapters every single month.",
  },
  {
    value: "99.9%",
    label: "Exam Night Uptime",
    detail: "High-speed NVMe cloud servers optimized for massive traffic surges at 11:59 PM.",
  },
];
