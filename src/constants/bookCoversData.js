// src/constants/bookCoversData.js
// Single source of truth mapping subject slugs to approved cover templates, taglines, accents, and artwork.
// Generated from content/books/cover-mapping.md and content/tu/subjects-final.json.

export const DOMAIN_TO_COVER_STYLE = {
  management: "A",
  finance: "B",
  accounting: "B",
  marketing: "C",
  "information technology": "D",
  "business law": "E",
  "human resources": "F",
  economics: "B",
};

export const DOMAIN_FALLBACK_IMAGES = {
  management: "/subjects/pom.jpg",
  finance: "/subjects/fm.jpg",
  accounting: "/subjects/cma.jpg",
  marketing: "/subjects/mm-dark-v1.jpg",
  "information technology": "/subjects/digital-tech.jpg",
  "business law": "/subjects/bl-editorial-cover.jpg",
  "human resources": "/subjects/hrm.jpg",
  economics: "/subjects/micro.jpg",
};

export function getStyleByDomain(domain) {
  if (!domain) return "A";
  const normalized = String(domain).trim().toLowerCase();
  return DOMAIN_TO_COVER_STYLE[normalized] || "A";
}

export function getFallbackImageByDomain(domain) {
  if (!domain) return "/subjects/pom.jpg";
  const normalized = String(domain).trim().toLowerCase();
  return DOMAIN_FALLBACK_IMAGES[normalized] || "/subjects/pom.jpg";
}

export const BOOK_COVERS_DATA = {
  // Semester 1
  "tu-english-i": {
    coverStyle: "A",
    tagline: "Academic reading, critical analysis, and composition skills.",
    accent: "#3B82F6",
    image: "/subjects/bc.jpg",
  },
  "tu-foundation-of-business-management": {
    coverStyle: "A",
    tagline: "Core managerial functions, organizational structure, and leadership.",
    accent: "#F59E0B",
    image: "/subjects/pom.jpg",
  },
  "tu-micro-economics-for-business": {
    coverStyle: "B",
    tagline: "Consumer behavior, market structures, and price theory.",
    accent: "#0D9488",
    image: "/subjects/micro.jpg",
  },
  "tu-business-mathematics-i": {
    coverStyle: "B",
    tagline: "Calculus curves, coordinate geometry, and matrix algebra.",
    accent: "#6366F1",
    image: "/subjects/math-calculus.jpg",
  },
  "tu-it-and-applications": {
    coverStyle: "D",
    tagline: "Computer architectures, operating systems, and business software.",
    accent: "#06B6D4",
    image: "/subjects/digital-tech.jpg",
  },

  // Semester 2
  "tu-english-ii": {
    coverStyle: "A",
    tagline: "Discourse analysis, literary perspectives, and persuasive writing.",
    accent: "#2563EB",
    image: "/subjects/the-idiot.png",
  },
  "tu-financial-accounting": {
    coverStyle: "B",
    tagline: "Recording transactions, balance sheets, and financial statements.",
    accent: "#10B981",
    image: "/subjects/fa-double-exposure-v1.jpg",
  },
  "tu-macro-economics-for-business": {
    coverStyle: "B",
    tagline: "National income, monetary policy, and macroeconomic dynamics.",
    accent: "#0F766E",
    image: "/subjects/macro-eye-1.jpg",
  },
  "tu-seminar-on-contemporary-issues-of-macro-economics": {
    coverStyle: "C",
    tagline: "Contemporary economic research and public policy debate.",
    accent: "#14B8A6",
    image: "/subjects/macro-eye-2.jpg",
  },
  "tu-business-mathematics-ii": {
    coverStyle: "B",
    tagline: "Differential equations, optimization, and linear programming methods.",
    accent: "#4F46E5",
    image: "/subjects/macro-eye-3.jpg",
  },
  "tu-database-management-system": {
    coverStyle: "D",
    tagline: "Relational data modeling, SQL queries, and normalization.",
    accent: "#0284C7",
    image: "/subjects/mis.jpg",
  },

  // Semester 3
  "tu-business-communication": {
    coverStyle: "F",
    tagline: "Professional correspondence, executive reporting, and oral presentations.",
    accent: "#EC4899",
    image: "/subjects/tech-portrait.jpg",
  },
  "tu-business-statistics": {
    coverStyle: "B",
    tagline: "Probability distributions, regression, and statistical hypothesis testing.",
    accent: "#8B5CF6",
    image: "/subjects/stats.jpg",
  },
  "tu-leadership-and-organizational-behavior": {
    coverStyle: "A",
    tagline: "Individual behavior, team dynamics, and leadership influence.",
    accent: "#EA580C",
    image: "/subjects/ob.jpg",
  },
  "tu-seminar-in-leadership-and-organizational-behavior": {
    coverStyle: "E",
    tagline: "Case presentations on modern corporate leadership behavior.",
    accent: "#F97316",
    image: "/subjects/mm-ts-street.jpg",
  },
  "tu-fundamentals-of-finance": {
    coverStyle: "B",
    tagline: "Time value of money, risk, and valuation.",
    accent: "#2563EB",
    image: "/subjects/fm.jpg",
  },
  "tu-cost-and-management-accounting": {
    coverStyle: "B",
    tagline: "Cost accounting, overhead allocation, and budgeting decisions.",
    accent: "#059669",
    image: "/subjects/cma.jpg",
  },

  // Semester 4
  "tu-legal-environment-for-business-in-nepal": {
    coverStyle: "E",
    tagline: "Commercial statutes, contracts, and company law provisions.",
    accent: "#E11D48",
    image: "/subjects/bl-editorial-cover.jpg",
  },
  "tu-human-resource-management-and-technology": {
    coverStyle: "F",
    tagline: "Talent acquisition, personnel analytics, and HR systems.",
    accent: "#D97706",
    image: "/subjects/hrm.jpg",
  },
  "tu-sociology-for-business-management": {
    coverStyle: "A",
    tagline: "Social structures, culture, and institutions influencing business.",
    accent: "#475569",
    image: "/subjects/ir.jpg",
  },
  "tu-fundamentals-of-marketing": {
    coverStyle: "C",
    tagline: "Customer value, market segmentation, and marketing mix.",
    accent: "#9333EA",
    image: "/subjects/mm-dark-v1.jpg",
  },
  "tu-financial-management": {
    coverStyle: "B",
    tagline: "Capital budgeting, working capital, and leverage analysis.",
    accent: "#1D4ED8",
    image: "/subjects/inv.jpg",
  },

  // Semester 5
  "tu-business-environment": {
    coverStyle: "A",
    tagline: "Macro-environmental appraisal, policy, and global competitiveness.",
    accent: "#0284C7",
    image: "/subjects/ir.jpg",
  },
  "tu-taxation-and-auditing": {
    coverStyle: "B",
    tagline: "Income tax assessment, VAT compliance, and auditing.",
    accent: "#047857",
    image: "/subjects/tax.jpg",
  },
  "tu-operations-management": {
    coverStyle: "G",
    tagline: "Production planning, capacity design, and quality inspection.",
    accent: "#CA8A04",
    image: "/subjects/scm.jpg",
  },
  "tu-business-information-system": {
    coverStyle: "D",
    tagline: "Enterprise systems, information flow, and decision support.",
    accent: "#4F46E5",
    image: "/subjects/ecom-dollar-tech.jpg",
  },
  "tu-psychology": {
    coverStyle: "E",
    tagline: "Cognitive processes, motivation theory, and employee perception.",
    accent: "#DB2777",
    image: "/subjects/space-noir.png",
  },

  // Semester 6
  "tu-business-research-methods": {
    coverStyle: "C",
    tagline: "Scientific methodology, survey design, and data interpretation.",
    accent: "#0F172A",
    image: "/subjects/sherlock.png",
  },
  "tu-financial-markets-and-services": {
    coverStyle: "B",
    tagline: "Securities markets, financial intermediaries, and capital trading.",
    accent: "#1E40AF",
    image: "/subjects/macro-eye-1.jpg",
  },
  "tu-nepalese-history-and-politics": {
    coverStyle: "A",
    tagline: "Historical developments and constitutional governance in Nepal.",
    accent: "#B91C1C",
    image: "/subjects/puffs-of-sand.png",
  },
  "tu-entrepreneurship-and-business-resource-mapping": {
    coverStyle: "A",
    tagline: "New venture creation, venture financing, and resources.",
    accent: "#F59E0B",
    image: "/subjects/ent.jpg",
  },
  "tu-e-commerce": {
    coverStyle: "D",
    tagline: "Digital storefronts, secure payment gateways, and logistics.",
    accent: "#EAB308",
    image: "/subjects/ecom-cover-v1.jpg",
  },

  // Semester 7 Specializations
  "tu-business-ethics-and-corporate-governance": {
    coverStyle: "H",
    tagline: "Moral governance frameworks, compliance, and corporate responsibility.",
    accent: "#334155",
    image: "/subjects/space-noir.png",
  },
  "tu-working-capital-management": {
    coverStyle: "B",
    tagline: "Cash cycles, receivables control, and inventory financing.",
    accent: "#2563EB",
    image: "/subjects/fm.jpg",
  },
  "tu-investment-analysis": {
    coverStyle: "B",
    tagline: "Security evaluation, portfolio theory, and market efficiency.",
    accent: "#1D4ED8",
    image: "/subjects/inv.jpg",
  },
  "tu-commercial-banks-management": {
    coverStyle: "H",
    tagline: "Commercial credit evaluation, liquidity, and bank reserves.",
    accent: "#1E3A8A",
    image: "/subjects/ecom-dollar-tech.jpg",
  },
  "tu-fundamentals-of-cooperative-management": {
    coverStyle: "A",
    tagline: "Principles, structure, and operations of financial cooperatives.",
    accent: "#047857",
    image: "/subjects/pom.jpg",
  },
  "tu-productivity-management": {
    coverStyle: "G",
    tagline: "Work study, output measurement, and efficiency improvement.",
    accent: "#0284C7",
    image: "/subjects/scm.jpg",
  },
  "tu-project-management": {
    coverStyle: "G",
    tagline: "Project scheduling, risk assessment, and resource allocation.",
    accent: "#6366F1",
    image: "/subjects/modern-catalog.png",
  },
  "tu-supply-chain-management": {
    coverStyle: "G",
    tagline: "Logistics networks, inventory policies, and supplier relationships.",
    accent: "#D97706",
    image: "/subjects/scm.jpg",
  },
  "tu-service-operations-and-management": {
    coverStyle: "G",
    tagline: "Service delivery architectures, queueing theory, and standards.",
    accent: "#0D9488",
    image: "/subjects/modern-catalog.png",
  },
  "tu-management-of-micro-enterprise": {
    coverStyle: "A",
    tagline: "Small enterprise management, viability, and operational growth.",
    accent: "#B45309",
    image: "/subjects/ent.jpg",
  },
  "tu-business-plan-for-micro-enterprise": {
    coverStyle: "F",
    tagline: "Feasibility analysis and comprehensive small enterprise drafting.",
    accent: "#C2410C",
    image: "/subjects/rainlit-umbrella.png",
  },
  "tu-micro-finance": {
    coverStyle: "B",
    tagline: "Microcredit methodologies, rural finance, and group lending.",
    accent: "#059669",
    image: "/subjects/ecom-card-pay.jpg",
  },
  "tu-micro-insurance": {
    coverStyle: "B",
    tagline: "Micro insurance risk pooling and grassroots underwriting.",
    accent: "#0F766E",
    image: "/subjects/bl.jpg",
  },
  "tu-consumer-behavior": {
    coverStyle: "E",
    tagline: "Psychological motivations and sociological influences on consumers.",
    accent: "#9333EA",
    image: "/subjects/digital-shopping.jpg",
  },
  "tu-fundamentals-of-selling": {
    coverStyle: "F",
    tagline: "Personal sales presentations, negotiation, and closing methods.",
    accent: "#7C3AED",
    image: "/subjects/mm-ts-street.jpg",
  },
  "tu-distribution-management": {
    coverStyle: "G",
    tagline: "Intermediary channels, distribution logistics, and wholesale networks.",
    accent: "#6D28D9",
    image: "/subjects/scm.jpg",
  },
  "tu-sales-management": {
    coverStyle: "F",
    tagline: "Sales territory design, compensation quotas, and performance.",
    accent: "#5B21B6",
    image: "/subjects/mm-ts-neon.jpg",
  },
  "tu-fundamentals-of-advertising": {
    coverStyle: "C",
    tagline: "Media planning, creative copywriting, and agency management.",
    accent: "#C026D3",
    image: "/subjects/mm-billboard.jpg",
  },
  "tu-taxation-in-nepal": {
    coverStyle: "B",
    tagline: "Direct and indirect statutory tax laws in Nepal.",
    accent: "#047857",
    image: "/subjects/tax.jpg",
  },
  "tu-corporate-accounting": {
    coverStyle: "B",
    tagline: "Share capital accounting, mergers, and consolidated statements.",
    accent: "#065F46",
    image: "/subjects/fa-cover.jpg",
  },
  "tu-budgeting": {
    coverStyle: "B",
    tagline: "Master budgets, variance calculation, and managerial control.",
    accent: "#15803D",
    image: "/subjects/cma.jpg",
  },
  "tu-accounting-for-insurance": {
    coverStyle: "B",
    tagline: "Life and non-life statutory accounting principles.",
    accent: "#0E7490",
    image: "/subjects/bl.jpg",
  },

  // Semester 8 Specializations
  "tu-strategic-management": {
    coverStyle: "C",
    tagline: "Industry analysis, strategic planning, and competitive positioning.",
    accent: "#1E293B",
    image: "/subjects/sm.jpg",
  },
  "tu-financial-derivatives": {
    coverStyle: "B",
    tagline: "Forward contracts, financial futures, options, and swaps.",
    accent: "#2563EB",
    image: "/subjects/ecom-card-pay.jpg",
  },
  "tu-microfinance-management": {
    coverStyle: "A",
    tagline: "Microcredit institutions, sustainability, and credit delivery systems.",
    accent: "#059669",
    image: "/subjects/pom.jpg",
  },
  "tu-insurance-and-risk-management": {
    coverStyle: "B",
    tagline: "Actuarial principles, underwriting policies, and risk mitigation.",
    accent: "#0D9488",
    image: "/subjects/bl.jpg",
  },
  "tu-corporate-financing-decision": {
    coverStyle: "B",
    tagline: "Capital structure theory, dividend policy, and valuation.",
    accent: "#1D4ED8",
    image: "/subjects/ecom-dollar-tech.jpg",
  },
  "tu-industrial-relations": {
    coverStyle: "E",
    tagline: "Labor legislation, trade union collective bargaining, disputes.",
    accent: "#DC2626",
    image: "/subjects/ir.jpg",
  },
  "tu-total-quality-management": {
    coverStyle: "G",
    tagline: "Six Sigma, quality control cycles, and ISO certifications.",
    accent: "#0284C7",
    image: "/subjects/modern-catalog.png",
  },
  "tu-creativity-and-innovation-management": {
    coverStyle: "F",
    tagline: "Design thinking, organizational creativity, and innovative execution.",
    accent: "#F59E0B",
    image: "/subjects/rainlit-umbrella.png",
  },
  "tu-employability-skills-management": {
    coverStyle: "E",
    tagline: "Career competencies, interview mastery, and executive presence.",
    accent: "#059669",
    image: "/subjects/tech-portrait.jpg",
  },
  "tu-cooperative-management": {
    coverStyle: "A",
    tagline: "Cooperative governance, member engagement, and financial audits.",
    accent: "#047857",
    image: "/subjects/pom.jpg",
  },
  "tu-social-entrepreneurship": {
    coverStyle: "A",
    tagline: "Sustainable business models tackling pressing community challenges.",
    accent: "#10B981",
    image: "/subjects/ent.jpg",
  },
  "tu-project-planning-and-entrepreneurial-marketing": {
    coverStyle: "F",
    tagline: "Targeted marketing campaigns and planning for micro ventures.",
    accent: "#EA580C",
    image: "/subjects/mm-cand-3.jpg",
  },
  "tu-services-marketing": {
    coverStyle: "C",
    tagline: "Service blueprinting, customer retention, and service intangibility.",
    accent: "#8B5CF6",
    image: "/subjects/mm-cand-1.jpg",
  },
  "tu-public-relations-and-media-management": {
    coverStyle: "C",
    tagline: "Press relations, brand reputation, and crisis communications.",
    accent: "#4338CA",
    image: "/subjects/mm-ts-aerial.jpg",
  },
  "tu-retail-marketing": {
    coverStyle: "G",
    tagline: "Merchandising layouts, retail store logistics, and visual displays.",
    accent: "#7C3AED",
    image: "/subjects/digital-shopping.jpg",
  },
  "tu-marketing-research": {
    coverStyle: "C",
    tagline: "Sampling designs, data gathering methods, and market insights.",
    accent: "#6D28D9",
    image: "/subjects/sherlock.png",
  },
  "tu-internet-marketing": {
    coverStyle: "D",
    tagline: "Search engine visibility, online analytics, and inbound campaigns.",
    accent: "#EAB308",
    image: "/subjects/ecom-hand-phone.jpg",
  },
  "tu-branding": {
    coverStyle: "C",
    tagline: "Brand identity development, equity management, and trademarks.",
    accent: "#DB2777",
    image: "/subjects/mm-shibuya-vert.jpg",
  },
  "tu-accounting-for-banking": {
    coverStyle: "H",
    tagline: "Statutory reporting and treasury transaction accounting for banks.",
    accent: "#1E3A8A",
    image: "/subjects/inv.jpg",
  },
  "tu-corporate-auditing": {
    coverStyle: "B",
    tagline: "Auditing standards, internal controls, and verification procedures.",
    accent: "#065F46",
    image: "/subjects/tax.jpg",
  },
  "tu-accounting-for-business": {
    coverStyle: "B",
    tagline: "Accounting methods for specialized commercial enterprises.",
    accent: "#047857",
    image: "/subjects/fa-cover.jpg",
  },
  "tu-accounting-for-financial-analysis": {
    coverStyle: "B",
    tagline: "Financial ratio models, cash flows, and credit appraisal.",
    accent: "#0F766E",
    image: "/subjects/cma.jpg",
  },
  // Pokhara University BBA General Subjects
  "pu-english": {
    coverStyle: "A",
    tagline: "Academic reading, critical analysis, and composition skills.",
    accent: "#3B82F6",
    image: "/subjects/bc.jpg",
  },
  "pu-basic-mathematics": {
    coverStyle: "B",
    tagline: "Algebra, calculus, sets, functions, and mathematical modeling.",
    accent: "#6366F1",
    image: "/subjects/math-calculus.jpg",
  },
  "pu-it-for-business": {
    coverStyle: "D",
    tagline: "Information systems, digital architectures, and business applications.",
    accent: "#06B6D4",
    image: "/subjects/digital-tech.jpg",
  },
  "pu-behavioral-science": {
    coverStyle: "A",
    tagline: "Human psychology, sociology, culture, and individual dynamics in society.",
    accent: "#8B5CF6",
    image: "/subjects/ob.jpg",
  },
  "pu-principles-of-management": {
    coverStyle: "A",
    tagline: "Core managerial functions, organizational structure, planning, and leadership.",
    accent: "#F59E0B",
    image: "/subjects/pom.jpg",
  },
  "pu-software-skills-practicum": {
    coverStyle: "D",
    tagline: "Hands-on spreadsheet modeling, database queries, and presentation software.",
    accent: "#0EA5E9",
    image: "/subjects/digital-shopping.jpg",
  },
  "pu-business-communication": {
    coverStyle: "A",
    tagline: "Executive report writing, persuasive presentations, and organizational rhetoric.",
    accent: "#2563EB",
    image: "/subjects/bc.jpg",
  },
  "pu-business-mathematics": {
    coverStyle: "B",
    tagline: "Linear programming, matrix algebra, differential calculus, and optimization.",
    accent: "#4F46E5",
    image: "/subjects/math-calculus.jpg",
  },
  "pu-introduction-to-microeconomics": {
    coverStyle: "B",
    tagline: "Consumer choice, market equilibrium, cost curves, and pricing mechanisms.",
    accent: "#0D9488",
    image: "/subjects/micro.jpg",
  },
  "pu-fundamentals-of-organizational-behavior": {
    coverStyle: "A",
    tagline: "Personality, motivation, group dynamics, leadership, and workplace culture.",
    accent: "#9333EA",
    image: "/subjects/ob.jpg",
  },
  "pu-financial-accounting": {
    coverStyle: "B",
    tagline: "Recording transactions, balance sheets, cash flow, and financial disclosure.",
    accent: "#10B981",
    image: "/subjects/fa-double-exposure-v1.jpg",
  },
  "pu-soft-skills-practicum": {
    coverStyle: "A",
    tagline: "Interpersonal communication, active listening, teamwork, and interview skills.",
    accent: "#D97706",
    image: "/subjects/the-idiot.png",
  },
  "pu-business-statistics": {
    coverStyle: "B",
    tagline: "Probability distributions, sampling theory, confidence intervals, and hypothesis testing.",
    accent: "#059669",
    image: "/subjects/stats.jpg",
  },
  "pu-introduction-to-macroeconomics": {
    coverStyle: "B",
    tagline: "National income accounting, monetary aggregates, fiscal policies, and inflation.",
    accent: "#0F766E",
    image: "/subjects/macro-eye-1.jpg",
  },
  "pu-cost-and-management-accounting": {
    coverStyle: "B",
    tagline: "Cost allocation, CVP analysis, budgetary control, and variance analysis.",
    accent: "#047857",
    image: "/subjects/cma.jpg",
  },
  "pu-essentials-of-finance": {
    coverStyle: "B",
    tagline: "Time value of money, risk and return trade-offs, and securities valuation.",
    accent: "#D97706",
    image: "/subjects/fm.jpg",
  },
  "pu-principles-of-marketing": {
    coverStyle: "C",
    tagline: "Market segmentation, targeting, positioning, and the marketing mix (4Ps).",
    accent: "#DC2626",
    image: "/subjects/mm-dark-v1.jpg",
  },
  "pu-digital-marketing-practicum": {
    coverStyle: "D",
    tagline: "SEO strategies, social media campaigns, content analytics, and conversion funnels.",
    accent: "#EA580C",
    image: "/subjects/ecom-hand-phone.jpg",
  },
  "pu-data-analysis-and-modeling": {
    coverStyle: "B",
    tagline: "Regression modeling, multivariate analytics, forecasting, and data visualization.",
    accent: "#4338CA",
    image: "/subjects/stats.jpg",
  },
  "pu-business-and-society": {
    coverStyle: "A",
    tagline: "Corporate social responsibility, stakeholder ethics, and sustainable governance.",
    accent: "#64748B",
    image: "/subjects/space-noir.png",
  },
  "pu-business-research-methods": {
    coverStyle: "A",
    tagline: "Research design, sampling frameworks, questionnaire design, and data interpretation.",
    accent: "#475569",
    image: "/subjects/sherlock.png",
  },
  "pu-human-resource-management": {
    coverStyle: "F",
    tagline: "Talent acquisition, performance appraisal, compensation design, and labor relations.",
    accent: "#7C3AED",
    image: "/subjects/hrm.jpg",
  },
  "pu-introduction-to-financial-management": {
    coverStyle: "B",
    tagline: "Capital budgeting, cost of capital, capital structure theory, and dividend policy.",
    accent: "#B45309",
    image: "/subjects/fm.jpg",
  },
  "pu-academic-writing": {
    coverStyle: "A",
    tagline: "Scholarly citation, synthesis, literature review writing, and argumentative structure.",
    accent: "#6D28D9",
    image: "/subjects/puffs-of-sand.png",
  },
  "pu-entrepreneurship-and-innovation": {
    coverStyle: "A",
    tagline: "Venture opportunity recognition, business model canvas, lean startup, and scaling.",
    accent: "#F59E0B",
    image: "/subjects/ent.jpg",
  },
  "pu-fundamentals-of-operations-management": {
    coverStyle: "A",
    tagline: "Process layout, quality management, capacity planning, and supply operations.",
    accent: "#0891B2",
    image: "/subjects/scm.jpg",
  },
  "pu-management-information-system": {
    coverStyle: "D",
    tagline: "Enterprise systems, database architecture, decision support, and IT infrastructure.",
    accent: "#0284C7",
    image: "/subjects/mis.jpg",
  },
  "pu-project-management": {
    coverStyle: "A",
    tagline: "WBS scheduling, critical path method (CPM/PERT), risk mitigation, and project lifecycle.",
    accent: "#2563EB",
    image: "/subjects/sm.jpg",
  },
  "pu-fintech-practicum": {
    coverStyle: "D",
    tagline: "Digital payment gateways, blockchain ledgers, mobile banking, and API integrations.",
    accent: "#10B981",
    image: "/subjects/ecom-card-pay.jpg",
  },
  "pu-essentials-of-e-business": {
    coverStyle: "D",
    tagline: "E-commerce architecture, online payment infrastructure, and digital consumer trust.",
    accent: "#FACC15",
    image: "/subjects/ecom-cover-v1.jpg",
  },
  "pu-international-business": {
    coverStyle: "A",
    tagline: "Globalization, trade theories, cross-cultural negotiation, and multinational entry.",
    accent: "#3B82F6",
    image: "/subjects/ir.jpg",
  },
  "pu-project-work": {
    coverStyle: "A",
    tagline: "Supervised field study, empirical research execution, and formal dissertation defense.",
    accent: "#6366F1",
    image: "/subjects/modern-catalog.png",
  },
  "pu-business-development-project": {
    coverStyle: "A",
    tagline: "Market feasibility modeling, venture pitch creation, and enterprise incubation.",
    accent: "#D97706",
    image: "/subjects/pom.jpg",
  },
  "pu-strategic-management": {
    coverStyle: "A",
    tagline: "Industry competitive dynamics, corporate portfolio strategies, and execution.",
    accent: "#1E3A8A",
    image: "/subjects/sm.jpg",
  },
  "pu-business-law": {
    coverStyle: "E",
    tagline: "Law of contracts, sale of goods, company formation, and dispute arbitration.",
    accent: "#0F172A",
    image: "/subjects/bl-editorial-cover.jpg",
  },
  "pu-business-environment": {
    coverStyle: "A",
    tagline: "Macroeconomic policy, regulatory framework, political factors, and industrial landscape in Nepal.",
    accent: "#047857",
    image: "/subjects/space-noir.png",
  },
  "pu-management-of-technology": {
    coverStyle: "D",
    tagline: "Technology forecasting, technology acquisition, innovation diffusion, and competitive strategy.",
    accent: "#0284C7",
    image: "/subjects/tech-portrait.jpg",
  },
  "pu-community-engagement-project": {
    coverStyle: "A",
    tagline: "Civic impact research, social enterprise intervention, and local grassroots engagement.",
    accent: "#0D9488",
    image: "/subjects/rainlit-umbrella.png",
  },
  "pu-internship": {
    coverStyle: "A",
    tagline: "Professional organizational placement, corporate apprenticeship, and final internship report.",
    accent: "#1E293B",
    image: "/subjects/modern-catalog.png",
  },
  // Pokhara University BBA-Finance Specialized Subjects
  "pu-corporate-finance": {
    coverStyle: "B",
    tagline: "Capital structure theory, valuation matrices, and financial decision-making.",
    accent: "#D97706",
    image: "/subjects/fm.jpg",
  },
  "pu-finance-management-information-system": {
    coverStyle: "D",
    tagline: "Financial databases, ERP systems, decision support, and IT infrastructure.",
    accent: "#0284C7",
    image: "/subjects/mis.jpg",
  },
  "pu-financial-institutions-and-market": {
    coverStyle: "B",
    tagline: "Commercial banking structure, money markets, capital instruments, and regulation in Nepal.",
    accent: "#047857",
    image: "/subjects/fa-cover.jpg",
  },
  "pu-fundamentals-of-investment-management": {
    coverStyle: "B",
    tagline: "Portfolio diversification, security analysis, risk modeling, and asset valuation.",
    accent: "#10B981",
    image: "/subjects/inv.jpg",
  },
  "pu-financial-law": {
    coverStyle: "E",
    tagline: "Banking regulation, securities acts, negotiable instruments, and financial compliance in Nepal.",
    accent: "#0F172A",
    image: "/subjects/bl-editorial-cover.jpg",
  },
};

/**
 * Helper to safely lookup book cover metadata by slug, supporting aliases with or without "tu-" prefix.
 */
export function getBookCoverData(slug) {
  if (!slug) return {};
  const clean = String(slug).trim().toLowerCase();
  if (BOOK_COVERS_DATA[clean]) return BOOK_COVERS_DATA[clean];
  if (clean.startsWith("tu-")) {
    const withoutTu = clean.replace(/^tu-/, "");
    if (BOOK_COVERS_DATA[withoutTu]) return BOOK_COVERS_DATA[withoutTu];
  } else {
    const withTu = `tu-${clean}`;
    if (BOOK_COVERS_DATA[withTu]) return BOOK_COVERS_DATA[withTu];
  }
  // Common shorthand aliases
  const aliases = {
    pom: "tu-foundation-of-business-management",
    "principles-of-management": "tu-foundation-of-business-management",
    fa: "tu-financial-accounting",
    mm: "tu-fundamentals-of-marketing",
    "marketing-management": "tu-fundamentals-of-marketing",
    "e-com": "tu-e-commerce",
    ecom: "tu-e-commerce",
    bl: "tu-legal-environment-for-business-in-nepal",
    "business-law": "tu-legal-environment-for-business-in-nepal",
  };
  const target = aliases[clean];
  return target && BOOK_COVERS_DATA[target] ? BOOK_COVERS_DATA[target] : {};
}
