/**
 * Ibne Nur Akondo — Personal Website & CMS Engine
 * Supports:
 * 1. Dynamic CMS Article Store (English & Bengali)
 * 2. Optional Live Google Blogger JSON Feed Sync (zero-code publishing via Blogger)
 * 3. Decap / Sveltia CMS JSON content loading
 * 4. Automatic Reading Time, Table of Contents (TOC), Related Posts, Prev/Next Nav
 */

const SITE_CONFIG = {
  ownerName: "Ibne Nur Akondo",
  ownerNameBn: "ইবনে নূর আকন্দ",
  headline: "Learning, Thinking, Writing & Building",
  tagline: "Student • Writer & Blogger • Research Enthusiast • Technology & AI Learner • Education & Social Development Enthusiast",
  email: "contact@ibnenurakondo.example.com", // Editable placeholder
  bloggerBlogUrl: "", // Optional: e.g. "https://ibnenurakondo.blogspot.com" to auto-pull live Blogger posts
  socialLinks: {
    facebook: "https://facebook.com/",
    linkedin: "https://linkedin.com/",
    github: "https://github.com/",
    x: "https://x.com/"
  },
  categories: [
    "Education",
    "Research",
    "Artificial Intelligence",
    "Technology",
    "Psychology",
    "History and Society",
    "Leadership",
    "Youth Development",
    "Personal Reflections",
    "Ideas and Essays"
  ]
};

// CMS Content Database (Starter articles in English and Bengali — no fabricated credentials)
const CMS_ARTICLES = [
  {
    id: "ai-learning-companion-for-students",
    title: "How Students Can Use Artificial Intelligence as a Thoughtful Learning Companion",
    category: "Artificial Intelligence",
    tags: ["AI in Education", "Self-Learning", "Critical Thinking"],
    date: "2026-10-10",
    featured: true,
    lang: "en",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%2314243A'/><circle cx='650' cy='100' r='180' fill='%23367C80' opacity='0.25'/><rect x='60' y='80' width='120' height='6' fill='%23367C80'/><text x='60' y='210' fill='%23F8F7F3' font-family='Georgia, serif' font-size='34' font-weight='bold'>AI &amp; Human Inquiry</text><text x='60' y='260' fill='%23E8E9EC' font-family='sans-serif' font-size='20'>Using technology to sharpen, not replace, thinking</text></svg>",
    imageAlt: "Editorial illustration representing Artificial Intelligence and Human Inquiry",
    excerpt: "Artificial intelligence tools can summarize texts in seconds, yet true learning still demands curiosity, questioning, and synthesis. Here is a practical framework for using AI without outsourcing our thinking.",
    content: `
      <p>Every generation of students encounters a new set of tools that reshapes how knowledge is accessed. Today, conversational AI systems can explain complex concepts, translate languages, and organize study notes within seconds. Yet speed of access is not the same as depth of understanding.</p>
      <h2>The Difference Between Answers and Understanding</h2>
      <p>When we use AI merely to generate finished answers, we bypass the productive struggle that builds mental models. Real intellectual growth happens when we wrestle with a question, test our assumptions, and connect ideas across disciplines.</p>
      <blockquote>"Technology is most valuable when it expands the quality of our questions rather than simply multiplying ready-made answers."</blockquote>
      <h2>Three Ways to Use AI as a Study Partner</h2>
      <h3>1. Socratic Dialogue and Concept Testing</h3>
      <p>Instead of asking an AI tool to write a summary for you, try explaining a concept in your own words first and asking the tool to point out gaps, counterexamples, or unclear reasoning.</p>
      <h3>2. Cross-Disciplinary Exploration</h3>
      <p>Use AI to bridge subjects—such as connecting principles from psychology with educational reform, or examining how historical technological shifts influenced society.</p>
      <h3>3. Bilingual Learning in Bengali and English</h3>
      <p>For learners navigating global literature alongside local contexts, AI can help translate technical terminology into clear Bengali explanations while preserving the original English concepts for deeper reading.</p>
      <h2>Looking Ahead</h2>
      <p>As learners and builders, our responsibility is to cultivate judgment, curiosity, and ethical awareness alongside technical literacy.</p>
    `
  },
  {
    id: "shiksha-o-gaveshana-notun-projonmo",
    title: "শিক্ষা, কৌতূহল ও স্বশিক্ষা: নতুন প্রজন্মের শেখার ধরণ কেমন হওয়া উচিত?",
    category: "Education",
    tags: ["শিক্ষা", "স্বশিক্ষা", "Youth Development"],
    date: "2026-10-08",
    featured: true,
    lang: "bn",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%231E3554'/><circle cx='150' cy='350' r='160' fill='%23367C80' opacity='0.3'/><rect x='60' y='80' width='120' height='6' fill='%23367C80'/><text x='60' y='210' fill='%23F8F7F3' font-family='sans-serif' font-size='34' font-weight='bold'>শিক্ষা ও স্বশিক্ষার আনন্দ</text><text x='60' y='260' fill='%23E8E9EC' font-family='sans-serif' font-size='20'>মুখস্থবিদ্যার বাইরে প্রশ্ন করার অভ্যাস ও চিন্তাশীলতা</text></svg>",
    imageAlt: "শিক্ষা ও স্বশিক্ষার আনন্দ বিষয়ক প্রচ্ছদ চিত্র",
    excerpt: "শুধু পরীক্ষার ফলাফল বা সনদের গণ্ডিতে সীমাবদ্ধ না থেকে কীভাবে কৌতূহল, পাঠাভ্যাস এবং গবেষণামনস্কতা আমাদের শেখার যাত্রাকে অর্থবহ করে তুলতে পারে—সেই বিষয়ে একটি ব্যক্তিগত ভাবনা।",
    content: `
      <p class="bn-text">শিক্ষার মূল উদ্দেশ্য কেবল তথ্য মুখস্থ করা নয়; বরং চারপাশের জগতকে বোঝার দৃষ্টিভঙ্গি তৈরি করা। বর্তমান সময়ে তথ্যের কোনো অভাব নেই, কিন্তু তথ্যকে জ্ঞানে রূপান্তর করার জন্য প্রয়োজন মনোযোগ, বিশ্লেষণী ক্ষমতা এবং প্রশ্ন করার সাহস।</p>
      <h2 class="bn-text">কেন প্রশ্ন করার অভ্যাস জরুরি?</h2>
      <p class="bn-text">যেকোনো নতুন বিষয় শেখার শুরু হয় একটি সাধারণ প্রশ্ন থেকে—‘কেন এমন হয়?’ বা ‘এর পেছনের কারণ কী?’। আমরা যখন পাঠ্যবইয়ের বাইরেও নিজস্ব কৌতূহল থেকে পড়তে শুরু করি, তখন শেখাটা আর বোঝা মনে হয় না।</p>
      <blockquote class="bn-text">"স্বশিক্ষা মানুষকে কেবল দক্ষ করে না, বরং একজন দায়িত্বশীল ও চিন্তাশীল নাগরিক হিসেবে গড়ে উঠতে সাহায্য করে।"</blockquote>
      <h2 class="bn-text">নিয়মিত নোট নেওয়া এবং লেখার অভ্যাস</h2>
      <h3 class="bn-text">১. পঠিত বিষয়ের সারসংক্ষেপ নিজের ভাষায় লেখা</h3>
      <p class="bn-text">কোনো বই বা প্রবন্ধ পড়ার পর সেটি নিজের ভাষায় সংক্ষেপে লিখে রাখলে চিন্তা অনেক বেশি স্পষ্ট হয় এবং দীর্ঘদিন মনে থাকে।</p>
      <h3 class="bn-text">২. প্রযুক্তির ইতিবাচক ব্যবহার</h3>
      <p class="bn-text">অনলাইন কোর্স, উন্মুক্ত গবেষণা প্রবন্ধ এবং ডিজিটাল লাইব্রেরি ব্যবহার করে যেকোনো শিক্ষার্থী নিজের আগ্রহের বিষয়ে গভীর জ্ঞান অর্জন করতে পারে।</p>
      <h2 class="bn-text">উপসংহার</h2>
      <p class="bn-text">শেখার এই যাত্রা আজীবনের। ছোট ছোট নোট, নিয়মিত পাঠ এবং মুক্ত আলোচনার মাধ্যমেই আমরা নিজেদের ও সমাজের ইতিবাচক পরিবর্তনে ভূমিকা রাখতে পারি।</p>
    `
  },
  {
    id: "building-a-personal-research-habit",
    title: "The Art of Keeping a Research & Learning Journal",
    category: "Research",
    tags: ["Research Methods", "Note-Taking", "Personal Reflections"],
    date: "2026-10-04",
    featured: true,
    lang: "en",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%23222831'/><rect x='60' y='80' width='120' height='6' fill='%23367C80'/><text x='60' y='210' fill='%23F8F7F3' font-family='Georgia, serif' font-size='34' font-weight='bold'>Research &amp; Learning Notes</text><text x='60' y='260' fill='%23E8E9EC' font-family='sans-serif' font-size='20'>Turning daily reading into structured knowledge</text></svg>",
    imageAlt: "Illustration for Research and Learning Notes",
    excerpt: "Why documenting what we read, question, and observe every week builds a lasting foundation for deeper research and clearer writing.",
    content: `
      <p>Many great essays and projects begin as humble margin notes. Without a structured place to capture ideas, most of what we read fades within weeks.</p>
      <h2>What Belongs in a Learning Journal?</h2>
      <ul>
        <li><strong>Core Questions:</strong> Problems you are currently trying to understand.</li>
        <li><strong>Reading Syntheses:</strong> Key arguments from books and articles written in your own words.</li>
        <li><strong>Field Observations:</strong> Notes on education, technology, and social development around us.</li>
      </ul>
      <h2>Writing in Public</h2>
      <p>Sharing structured learning notes openly invites constructive feedback from fellow learners and creates a living archive of intellectual growth.</p>
    `
  },
  {
    id: "youth-leadership-and-social-development",
    title: "Youth Leadership and Community-Centered Social Development",
    category: "Youth Development",
    tags: ["Leadership", "History and Society", "Social Impact"],
    date: "2026-09-28",
    featured: false,
    lang: "en",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%2314243A'/><rect x='60' y='80' width='120' height='6' fill='%23C87D55'/><text x='60' y='210' fill='%23F8F7F3' font-family='Georgia, serif' font-size='32' font-weight='bold'>Youth &amp; Social Development</text><text x='60' y='260' fill='%23E8E9EC' font-family='sans-serif' font-size='20'>Empathy, responsibility, and collaborative action</text></svg>",
    imageAlt: "Editorial graphic for Youth and Social Development",
    excerpt: "Leadership is not defined by titles. It begins with listening deeply to community needs, learning continuously, and taking thoughtful local action.",
    content: `
      <p>When we talk about leadership among students and young people, we often focus on public speaking or formal positions. Yet the most enduring social development starts with empathy, careful observation, and ethical responsibility.</p>
      <h2>Three Pillars of Constructive Youth Leadership</h2>
      <h3>1. Empathy and Active Listening</h3>
      <p>Understanding social challenges requires listening to people's lived experiences before proposing solutions.</p>
      <h3>2. Knowledge Sharing</h3>
      <p>Making educational resources, digital literacy, and research accessible in both Bengali and English helps bridge opportunity gaps.</p>
      <h3>3. Consistency Over Spectacle</h3>
      <p>Small, sustained initiatives in education and community awareness create deeper long-term value than one-off events.</p>
    `
  },
  {
    id: "psychology-of-deep-focus-in-digital-age",
    title: "The Psychology of Deep Focus in an Age of Constant Notifications",
    category: "Psychology",
    tags: ["Psychology", "Technology", "Personal Reflections"],
    date: "2026-09-19",
    featured: false,
    lang: "en",
    image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'><rect width='800' height='450' fill='%23296165'/><rect x='60' y='80' width='120' height='6' fill='%23F8F7F3'/><text x='60' y='210' fill='%23F8F7F3' font-family='Georgia, serif' font-size='32' font-weight='bold'>Attention &amp; Deep Focus</text><text x='60' y='260' fill='%23E8E9EC' font-family='sans-serif' font-size='20'>Protecting mental clarity in a noisy digital world</text></svg>",
    imageAlt: "Illustration for Psychology of Deep Focus",
    excerpt: "Our attention is our scarcest cognitive resource. Exploring how environment design and intentional digital habits protect deep reading and reflection.",
    content: `
      <p>Modern digital platforms are engineered to capture attention in fragments. For students, writers, and researchers, fragmented attention makes deep comprehension difficult.</p>
      <h2>Designing a Calm Digital Workspace</h2>
      <p>By setting aside uninterrupted blocks for reading and writing, silencing non-essential alerts, and choosing calm tools over noisy feeds, we reclaim the mental space required for original thought.</p>
    `
  }
];

const RESEARCH_TOPICS = [
  {
    area: "AI & Digital Literacy in Education",
    status: "Ongoing Learning Note",
    description: "Exploring how students and self-learners can use AI tools ethically and effectively for bilingual study, comprehension, and research organization."
  },
  {
    area: "Accessible Education & Youth Development",
    status: "Inquiry Theme",
    description: "Studying models of peer learning, open educational resources, and community-driven youth empowerment in developing contexts."
  },
  {
    area: "Psychology of Learning & Attention",
    status: "Reading Track",
    description: "Investigating cognitive habits, metacognition, reflective writing, and sustained attention in digital environments."
  },
  {
    area: "Technology, History & Social Change",
    status: "Essay Series",
    description: "Examining how information technologies shape civic awareness, culture, and social development."
  }
];

const PROJECTS_LIST = [
  {
    title: "Personal Knowledge & Writing Archive",
    category: "Digital Garden & Blog",
    description: "A bilingual (English & Bengali) platform documenting essays, book notes, research questions, and reflections on education, AI, and society.",
    linkText: "Explore Articles",
    targetPage: "blog"
  },
  {
    title: "Bilingual Study & Research Notes Initiative",
    category: "Learning Project",
    description: "Organizing clear, beginner-friendly study notes on technology, artificial intelligence, and critical thinking for fellow learners.",
    linkText: "View Research Notes",
    targetPage: "research"
  },
  {
    title: "Curated Student Resource Directory",
    category: "Open Resource Collection",
    description: "A handpicked collection of free learning platforms, research tools, writing guides, and ethical AI workflows for students.",
    linkText: "Browse Resources",
    targetPage: "resources"
  }
];

const RESOURCES_LIST = [
  {
    title: "Google Scholar & OpenAlex",
    type: "Academic & Literature Discovery",
    description: "Free search engines for exploring peer-reviewed papers, preprints, and foundational research across disciplines.",
    url: "https://scholar.google.com/"
  },
  {
    title: "Zotero (Free Reference Manager)",
    type: "Research Organization",
    description: "An open-source, free tool to collect, organize, annotate, and cite research articles and reading materials.",
    url: "https://www.zotero.org/"
  },
  {
    title: "Khan Academy & MIT OpenCourseWare",
    type: "Self-Paced Learning",
    description: "World-class free courses covering mathematics, computer science, humanities, and foundational sciences.",
    url: "https://ocw.mit.edu/"
  },
  {
    title: "NotebookLM & Responsible AI Study Tools",
    type: "AI for Learning",
    description: "Grounded AI research notebooks that help analyze your own uploaded study notes and documents with citations.",
    url: "https://notebooklm.google/"
  }
];

const DISCUSSION_PROMPTS = [
  {
    topic: "AI & Critical Thinking",
    question: "How can students use AI tools daily while strengthening—rather than weakening—their own analytical writing and problem-solving skills?",
    bnQuestion: "কৃত্রিম বুদ্ধিমত্তা (AI) ব্যবহারের পাশাপাশি শিক্ষার্থীরা কীভাবে নিজেদের মৌলিক চিন্তা ও লেখার দক্ষতা আরও শক্তিশালী করতে পারে?"
  },
  {
    topic: "Education & Self-Learning",
    question: "What habits or free resources have helped you the most in learning outside the traditional classroom?",
    bnQuestion: "প্রাতিষ্ঠানিক ক্লাসরুমের বাইরে স্বশিক্ষায় কোন অভ্যাস বা উন্মুক্ত রিসোর্সগুলো আপনাকে সবচেয়ে বেশি সাহায্য করেছে?"
  },
  {
    topic: "Youth & Social Development",
    question: "What small, practical initiatives can students start locally to promote reading culture and digital literacy?",
    bnQuestion: "পাঠাভ্যাস ও ডিজিটাল সচেতনতা বাড়াতে শিক্ষার্থীরা স্থানীয়ভাবে কী ধরনের ছোট ও কার্যকর উদ্যোগ নিতে পারে?"
  }
];

// Utility: Calculate Reading Time ( ~200 words per minute )
function calculateReadingTime(htmlContent) {
  const plainText = htmlContent.replace(/<[^>]*>/g, " ").trim();
  const words = plainText.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

// Utility: Format Date nicely
function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch (e) {
    return dateStr;
  }
}

// State
let currentPage = "home";
let currentCategory = "All";
let currentSearchQuery = "";
let currentArticleId = null;

// Initialize App
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  setupEventListeners();
  handleInitialRoute();
});

function initTheme() {
  const savedTheme = localStorage.getItem("ina_theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeButtonLabel(savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("ina_theme", next);
  updateThemeButtonLabel(next);
}

function updateThemeButtonLabel(theme) {
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) {
    btn.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    btn.innerHTML = theme === "dark" ? "☀️" : "🌙";
  }
}

function setupEventListeners() {
  // Theme Toggle
  const themeBtn = document.getElementById("theme-toggle-btn");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  // Search Toggle
  const searchBtn = document.getElementById("search-toggle-btn");
  const searchDrawer = document.getElementById("search-drawer");
  const searchInput = document.getElementById("global-search-input");
  if (searchBtn && searchDrawer) {
    searchBtn.addEventListener("click", () => {
      searchDrawer.classList.toggle("open");
      if (searchDrawer.classList.contains("open") && searchInput) {
        searchInput.focus();
      }
    });
  }

  // Global Search Action
  const searchForm = document.getElementById("global-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      currentSearchQuery = searchInput.value.trim();
      navigateTo("blog");
    });
  }

  // Mobile Menu Toggle
  const mobileBtn = document.getElementById("mobile-menu-btn");
  const mainNav = document.getElementById("main-nav");
  if (mobileBtn && mainNav) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Hash navigation support
  window.addEventListener("hashchange", handleInitialRoute);
}

function handleInitialRoute() {
  const hash = window.location.hash.replace("#", "");
  if (!hash) {
    renderPage("home");
    return;
  }
  if (hash.startsWith("article/")) {
    const articleId = hash.replace("article/", "");
    openArticle(articleId, false);
    return;
  }
  if (hash.startsWith("category/")) {
    const cat = decodeURIComponent(hash.replace("category/", ""));
    currentCategory = cat;
    renderPage("blog", false);
    return;
  }
  const validPages = ["home", "about", "blog", "research", "projects", "resources", "discussion", "contact", "privacy"];
  if (validPages.includes(hash)) {
    renderPage(hash, false);
  } else {
    renderPage("home", false);
  }
}

function navigateTo(page, updateHash = true) {
  currentPage = page;
  if (updateHash) {
    window.location.hash = page === "home" ? "" : page;
  }
  const mainNav = document.getElementById("main-nav");
  if (mainNav) mainNav.classList.remove("open");
  renderPage(page, false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openArticle(articleId, updateHash = true) {
  currentArticleId = articleId;
  currentPage = "article";
  if (updateHash) {
    window.location.hash = `article/${articleId}`;
  }
  renderPage("article", false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function filterByCategory(category) {
  currentCategory = category;
  currentSearchQuery = "";
  navigateTo("blog");
}

function updateActiveNav(page) {
  document.querySelectorAll(".nav-link").forEach((btn) => {
    const target = btn.getAttribute("data-page");
    if (target === page || (page === "article" && target === "blog")) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Update SEO document title dynamically
  const pageTitles = {
    home: `${SITE_CONFIG.ownerName} — ${SITE_CONFIG.headline}`,
    about: `About — ${SITE_CONFIG.ownerName}`,
    blog: `Blog & Articles — ${SITE_CONFIG.ownerName}`,
    research: `Research & Learning Journal — ${SITE_CONFIG.ownerName}`,
    projects: `Projects & Initiatives — ${SITE_CONFIG.ownerName}`,
    resources: `Resources Library — ${SITE_CONFIG.ownerName}`,
    discussion: `Discussion & Open Questions — ${SITE_CONFIG.ownerName}`,
    contact: `Contact — ${SITE_CONFIG.ownerName}`,
    privacy: `Privacy Policy — ${SITE_CONFIG.ownerName}`
  };
  if (page === "article" && currentArticleId) {
    const post = CMS_ARTICLES.find((a) => a.id === currentArticleId);
    if (post) document.title = `${post.title} — ${SITE_CONFIG.ownerName}`;
  } else {
    document.title = pageTitles[page] || pageTitles.home;
  }
}

// Render Article Card Component (Dynamic from CMS_ARTICLES)
function renderArticleCard(article) {
  const readTime = calculateReadingTime(article.content);
  const isBn = article.lang === "bn";
  return `
    <article class="article-card">
      <a href="#article/${article.id}" onclick="event.preventDefault(); openArticle('${article.id}')" aria-label="Read ${article.title}">
        <img class="article-thumb" src="${article.image}" alt="${article.imageAlt}" loading="lazy" />
      </a>
      <div class="article-body">
        <div class="article-meta">
          <span class="article-category-badge">${article.category}</span>
          <span>${formatDate(article.date)}</span>
          <span>•</span>
          <span>${readTime}</span>
        </div>
        <h3 class="article-title ${isBn ? "bn-text" : ""}">
          <a href="#article/${article.id}" onclick="event.preventDefault(); openArticle('${article.id}')">${article.title}</a>
        </h3>
        <p class="article-excerpt ${isBn ? "bn-text" : ""}">${article.excerpt}</p>
        <div class="article-footer">
          <a href="#article/${article.id}" onclick="event.preventDefault(); openArticle('${article.id}')">
            ${isBn ? "পুরো প্রবন্ধ পড়ুন →" : "Read Article →"}
          </a>
        </div>
      </div>
    </article>
  `;
}

// Generate Table of Contents for Single Article
function buildArticleWithTOC(rawHtml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${rawHtml}</div>`, "text/html");
  const container = doc.body.firstChild;
  const headings = container.querySelectorAll("h2, h3");
  const tocItems = [];

  headings.forEach((h, index) => {
    const id = `section-${index + 1}`;
    h.setAttribute("id", id);
    tocItems.push({
      id,
      text: h.textContent,
      level: h.tagName.toLowerCase()
    });
  });

  return {
    processedHtml: container.innerHTML,
    tocItems
  };
}

// Main Page Renderer
function renderPage(page) {
  updateActiveNav(page);
  const main = document.getElementById("main-content");
  if (!main) return;

  if (page === "home") {
    const featuredPosts = CMS_ARTICLES.filter((a) => a.featured).slice(0, 3);
    const latestPosts = [...CMS_ARTICLES].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

    main.innerHTML = `
      <!-- 1. Hero Section -->
      <section class="hero-section">
        <div class="container hero-grid">
          <div>
            <span class="hero-badge">Welcome to My Digital Home • স্বাগতম</span>
            <h1 class="hero-title">${SITE_CONFIG.headline}</h1>
            <p class="hero-intro">
              Hello, I am <strong>${SITE_CONFIG.ownerName}</strong> (<span class="bn-text">${SITE_CONFIG.ownerNameBn}</span>). This website is my personal digital home for sharing articles, learning notes, research interests, projects, curated resources, and thoughtful ideas in both English and Bengali.
            </p>
            <div class="identity-pills" aria-label="Identity Pillars">
              <span class="identity-pill">Student</span>
              <span class="identity-pill">Writer &amp; Blogger</span>
              <span class="identity-pill">Research Enthusiast</span>
              <span class="identity-pill">Technology &amp; AI Learner</span>
              <span class="identity-pill">Education &amp; Social Development Enthusiast</span>
            </div>
            <div class="hero-cta-group">
              <a href="#blog" class="btn btn-primary" onclick="event.preventDefault(); navigateTo('blog')">Explore Articles</a>
              <a href="#about" class="btn btn-outline" onclick="event.preventDefault(); navigateTo('about')">About Ibne Nur Akondo</a>
            </div>
          </div>

          <aside class="hero-card" aria-label="Personal Profile Summary">
            <div class="profile-monogram" aria-hidden="true">INA</div>
            <h2>${SITE_CONFIG.ownerName}</h2>
            <div class="hero-card-role">Student, Writer &amp; Independent Learner</div>
            <blockquote class="hero-card-quote">
              "Dedicated to continuous learning, thoughtful inquiry, accessible education, and building purposeful ideas through writing and technology."
            </blockquote>
            <p class="bn-text" style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1rem;">
              শিক্ষা, গবেষণা, কৃত্রিম বুদ্ধিমত্তা, প্রযুক্তি এবং সমাজ উন্নয়নের নানা বিষয়ে আমার নিয়মিত পাঠ ও ভাবনার সংকলন।
            </p>
            <a href="#contact" onclick="event.preventDefault(); navigateTo('contact')" style="font-weight:600; font-size:0.9rem;">
              Get in Touch &amp; Collaborate →
            </a>
          </aside>
        </div>
      </section>

      <!-- 2. Featured Topics -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Knowledge Domains</div>
              <h2 class="section-title">Featured Topics &amp; Categories</h2>
            </div>
            <p class="section-desc">Explore articles and notes across my core areas of reading, reflection, and study.</p>
          </div>
          <div class="topics-grid">
            ${SITE_CONFIG.categories
              .map(
                (cat) => `
              <button class="topic-chip" onclick="filterByCategory('${cat}')">${cat}</button>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <!-- 3. Featured Articles (Dynamic from CMS) -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Selected Writing</div>
              <h2 class="section-title">Featured Articles</h2>
            </div>
            <a href="#blog" class="btn btn-outline" onclick="event.preventDefault(); navigateTo('blog')">View All Articles →</a>
          </div>
          <div class="articles-grid">
            ${featuredPosts.map(renderArticleCard).join("")}
          </div>
        </div>
      </section>

      <!-- 4. Latest Articles (Dynamic from CMS) -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Recent Publications</div>
              <h2 class="section-title">Latest Articles &amp; Essays</h2>
            </div>
            <a href="#blog" onclick="event.preventDefault(); navigateTo('blog')" style="font-weight:600;">Browse Full Archive →</a>
          </div>
          <div class="articles-grid">
            ${latestPosts.map(renderArticleCard).join("")}
          </div>
        </div>
      </section>

      <!-- 5. Research & Learning Interests -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Inquiry &amp; Study</div>
              <h2 class="section-title">Research &amp; Learning Interests</h2>
            </div>
            <a href="#research" onclick="event.preventDefault(); navigateTo('research')" style="font-weight:600;">Open Learning Journal →</a>
          </div>
          <div class="cards-grid-3">
            ${RESEARCH_TOPICS.map(
              (item) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${item.status}</span>
                  <h3>${item.area}</h3>
                  <p>${item.description}</p>
                </div>
                <a href="#research" onclick="event.preventDefault(); navigateTo('research')" style="font-weight:600; font-size:0.88rem;">Read Study Notes →</a>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>

      <!-- 6. Projects & Initiatives -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Building &amp; Organizing</div>
              <h2 class="section-title">Projects &amp; Initiatives</h2>
            </div>
            <a href="#projects" onclick="event.preventDefault(); navigateTo('projects')" style="font-weight:600;">All Projects →</a>
          </div>
          <div class="cards-grid-3">
            ${PROJECTS_LIST.map(
              (proj) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${proj.category}</span>
                  <h3>${proj.title}</h3>
                  <p>${proj.description}</p>
                </div>
                <a href="#${proj.targetPage}" onclick="event.preventDefault(); navigateTo('${proj.targetPage}')" style="font-weight:600; font-size:0.88rem;">${proj.linkText} →</a>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>

      <!-- 7. Recommended Resources -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Curated Shelf</div>
              <h2 class="section-title">Recommended Resources</h2>
            </div>
            <a href="#resources" onclick="event.preventDefault(); navigateTo('resources')" style="font-weight:600;">Explore All Resources →</a>
          </div>
          <div class="cards-grid-3">
            ${RESOURCES_LIST.slice(0, 3)
              .map(
                (res) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${res.type}</span>
                  <h3>${res.title}</h3>
                  <p>${res.description}</p>
                </div>
                <a href="${res.url}" target="_blank" rel="noopener noreferrer" style="font-weight:600; font-size:0.88rem;">Visit Resource ↗</a>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </section>

      <!-- 8. Contact & Collaboration Invitation -->
      <section class="section">
        <div class="container">
          <div class="info-card" style="padding: 2.5rem; text-align: center; align-items: center;">
            <span class="info-card-tag">Connect &amp; Converse</span>
            <h2 style="font-size: 1.9rem; margin-bottom: 0.75rem;">Interested in Discussing Ideas, Research, or Learning Projects?</h2>
            <p style="max-width: 640px; margin-bottom: 1.5rem;">
              I always welcome thoughtful conversations with fellow students, readers, writers, and educators about education, technology, AI learning, and social development.
            </p>
            <div class="hero-cta-group" style="justify-content: center;">
              <a href="#contact" class="btn btn-primary" onclick="event.preventDefault(); navigateTo('contact')">Send a Message</a>
              <a href="#discussion" class="btn btn-outline" onclick="event.preventDefault(); navigateTo('discussion')">Join the Discussion</a>
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "about") {
    main.innerHTML = `
      <section class="section">
        <div class="container" style="max-width: 840px;">
          <div class="section-eyebrow">Personal Profile</div>
          <h1 class="section-title" style="font-size: 2.4rem; margin-bottom: 1.2rem;">About Ibne Nur Akondo</h1>
          <p class="bn-text" style="font-size: 1.05rem; color: var(--teal); font-weight: 600;">
            ইবনে নূর আকন্দ — শিক্ষার্থী, লেখক ও ব্লগার, গবেষণা ও প্রযুক্তি অনুসারী
          </p>
          <div class="info-card" style="margin-top: 1.5rem; padding: 2.2rem;">
            <h2>Who I Am</h2>
            <p>
              I am <strong>Ibne Nur Akondo</strong>, a student, writer, blogger, and independent learner passionate about exploring ideas at the intersection of <strong>education, research, technology, artificial intelligence, psychology, and social development</strong>.
            </p>
            <p>
              I created this website as my personal digital home—a calm, distraction-free space to document what I am learning, share essays in both English and Bengali, organize study notes, and build useful resources for fellow learners.
            </p>

            <h2 style="margin-top: 1.5rem;">Core Identity &amp; Focus Areas</h2>
            <ul style="margin-left: 1.4rem; margin-bottom: 1.4rem; line-height: 1.85;">
              <li><strong>Student:</strong> Committed to lifelong curiosity, disciplined reading, and synthesizing knowledge across subjects.</li>
              <li><strong>Writer and Blogger:</strong> Writing essays, reflections, and structured guides in English and Bengali.</li>
              <li><strong>Research Enthusiast:</strong> Practicing structured inquiry, literature exploration, and critical thinking.</li>
              <li><strong>Technology and AI Learner:</strong> Exploring how artificial intelligence and modern digital tools can empower human learning ethically.</li>
              <li><strong>Education and Social Development Enthusiast:</strong> Advocating for accessible knowledge, youth development, and constructive social progress.</li>
            </ul>

            <h2 style="margin-top: 1.5rem;">Why This Website Exists</h2>
            <p>
              Social media feeds are fleeting, making it difficult to build a structured body of thought over time. By maintaining this personal archive, I aim to think more clearly through writing, preserve my learning notes, and connect with readers who share similar intellectual curiosities.
            </p>

            <div style="margin-top: 1.5rem; padding: 1.2rem; background: var(--off-white); border-left: 4px solid var(--teal); border-radius: 4px;">
              <strong>Editable Bio Note for Site Owner:</strong> You can update this section anytime from your Blogger "Pages" editor (or CMS dashboard) as you add new academic milestones, projects, or personal updates.
            </div>
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "blog") {
    let filtered = [...CMS_ARTICLES];
    if (currentCategory !== "All") {
      filtered = filtered.filter((a) => a.category.toLowerCase() === currentCategory.toLowerCase());
    }
    if (currentSearchQuery) {
      const q = currentSearchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <div class="section-eyebrow">Writing &amp; Essays</div>
              <h1 class="section-title">Blog &amp; Article Archive</h1>
            </div>
            <p class="section-desc">Articles, reflections, and study essays in English and বাংলা across 10 core categories.</p>
          </div>

          <!-- Search & Category Filter Bar -->
          <div style="margin-bottom: 2rem;">
            <div style="display:flex; gap:0.75rem; margin-bottom: 1.25rem; flex-wrap:wrap;">
              <input
                type="search"
                id="blog-inline-search"
                class="search-input"
                placeholder="Search articles by keyword, topic, or বাংলা..."
                value="${currentSearchQuery}"
                aria-label="Search blog articles"
              />
              ${
                currentSearchQuery || currentCategory !== "All"
                  ? `<button class="btn btn-outline" onclick="currentSearchQuery=''; currentCategory='All'; renderPage('blog', false);">Reset Filters</button>`
                  : ""
              }
            </div>

            <div class="topics-grid" role="tablist" aria-label="Article Categories">
              <button class="topic-chip ${currentCategory === "All" ? "active" : ""}" onclick="filterByCategory('All')">All Categories (${CMS_ARTICLES.length})</button>
              ${SITE_CONFIG.categories
                .map(
                  (cat) => `
                <button class="topic-chip ${currentCategory === cat ? "active" : ""}" onclick="filterByCategory('${cat}')">${cat}</button>
              `
                )
                .join("")}
            </div>
          </div>

          ${
            filtered.length > 0
              ? `<div class="articles-grid">${filtered.map(renderArticleCard).join("")}</div>`
              : `<div class="info-card" style="text-align:center; padding:3rem;">
                  <h3>No matching articles found in "${currentCategory}"</h3>
                  <p>As you publish new articles in this category from your Visual CMS editor, they will automatically appear here.</p>
                  <button class="btn btn-primary" onclick="filterByCategory('All')" style="margin: 0 auto;">Show All Articles</button>
                </div>`
          }
        </div>
      </section>
    `;

    const inlineSearch = document.getElementById("blog-inline-search");
    if (inlineSearch) {
      inlineSearch.addEventListener("input", (e) => {
        currentSearchQuery = e.target.value;
        renderPage("blog", false);
        const newInput = document.getElementById("blog-inline-search");
        if (newInput) {
          newInput.focus();
          newInput.setSelectionRange(newInput.value.length, newInput.value.length);
        }
      });
    }
    return;
  }

  if (page === "article") {
    const index = CMS_ARTICLES.findIndex((a) => a.id === currentArticleId);
    const article = index !== -1 ? CMS_ARTICLES[index] : CMS_ARTICLES[0];
    const prevArticle = index > 0 ? CMS_ARTICLES[index - 1] : null;
    const nextArticle = index < CMS_ARTICLES.length - 1 ? CMS_ARTICLES[index + 1] : null;
    const related = CMS_ARTICLES.filter((a) => a.id !== article.id && (a.category === article.category || a.lang === article.lang)).slice(0, 2);
    const { processedHtml, tocItems } = buildArticleWithTOC(article.content);
    const readTime = calculateReadingTime(article.content);
    const isBn = article.lang === "bn";
    const shareUrl = encodeURIComponent(window.location.href);
    const shareTitle = encodeURIComponent(article.title);

    main.innerHTML = `
      <div class="container">
        <div style="padding-top: 2rem;">
          <a href="#blog" onclick="event.preventDefault(); navigateTo('blog')" style="font-weight:600;">← Back to All Articles</a>
        </div>
        <div class="article-reader-layout">
          <article class="article-Single-main">
            <div class="article-meta">
              <span class="article-category-badge">${article.category}</span>
              <span>Published: ${formatDate(article.date)}</span>
              <span>•</span>
              <span>${readTime}</span>
              <span>•</span>
              <span>By <strong>${SITE_CONFIG.ownerName}</strong></span>
            </div>

            <h1 class="${isBn ? "bn-text" : ""}" style="font-size: clamp(1.75rem, 3vw, 2.4rem); margin: 0.75rem 0 1.25rem;">
              ${article.title}
            </h1>

            <img src="${article.image}" alt="${article.imageAlt}" style="width:100%; max-height:360px; object-fit:cover; border-radius:var(--radius-md); margin-bottom:1.75rem; border:1px solid var(--border-color);" />

            <div class="article-content ${isBn ? "bn-text" : ""}">
              ${processedHtml}
            </div>

            <!-- Tags -->
            <div style="margin-top: 2rem; display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
              <strong style="font-size:0.85rem;">Tags:</strong>
              ${article.tags.map((t) => `<span class="identity-pill">#${t}</span>`).join("")}
            </div>

            <!-- Social Sharing Links -->
            <div style="margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid var(--border-color); display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
              <strong style="font-size:0.9rem;">Share this article:</strong>
              <div style="display:flex; gap:0.6rem; flex-wrap:wrap;">
                <a class="btn btn-outline" style="padding:0.4rem 0.85rem; font-size:0.82rem;" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener noreferrer">Facebook</a>
                <a class="btn btn-outline" style="padding:0.4rem 0.85rem; font-size:0.82rem;" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a class="btn btn-outline" style="padding:0.4rem 0.85rem; font-size:0.82rem;" href="https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}" target="_blank" rel="noopener noreferrer">X / Twitter</a>
                <button class="btn btn-outline" style="padding:0.4rem 0.85rem; font-size:0.82rem;" onclick="navigator.clipboard.writeText(window.location.href); this.textContent='Copied Link ✓';">Copy Link</button>
              </div>
            </div>

            <!-- Previous / Next Article Navigation -->
            <nav class="post-nav-grid" aria-label="Previous and Next Articles">
              <div>
                ${
                  prevArticle
                    ? `<div class="post-nav-box" onclick="openArticle('${prevArticle.id}')">
                        <div style="font-size:0.78rem; color:var(--text-light);">← Previous Article</div>
                        <div style="font-weight:600; margin-top:0.25rem;">${prevArticle.title}</div>
                      </div>`
                    : ""
                }
              </div>
              <div>
                ${
                  nextArticle
                    ? `<div class="post-nav-box" style="text-align:right;" onclick="openArticle('${nextArticle.id}')">
                        <div style="font-size:0.78rem; color:var(--text-light);">Next Article →</div>
                        <div style="font-weight:600; margin-top:0.25rem;">${nextArticle.title}</div>
                      </div>`
                    : ""
                }
              </div>
            </nav>
          </article>

          <!-- Sidebar: Table of Contents & Related Articles -->
          <aside>
            ${
              tocItems.length > 0
                ? `<div class="toc-box" style="margin-bottom: 1.5rem;">
                    <div class="toc-title">Table of Contents</div>
                    <ul class="toc-list">
                      ${tocItems
                        .map(
                          (item) => `
                        <li style="padding-left: ${item.level === "h3" ? "0.85rem" : "0"};">
                          <a href="#${item.id}" onclick="event.preventDefault(); document.getElementById('${item.id}').scrollIntoView({behavior:'smooth'});">${item.text}</a>
                        </li>
                      `
                        )
                        .join("")}
                    </ul>
                  </div>`
                : ""
            }

            <div class="toc-box">
              <div class="toc-title">Related Articles</div>
              ${related
                .map(
                  (r) => `
                <div style="margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--soft-grey);">
                  <span style="font-size:0.74rem; color:var(--teal); font-weight:600;">${r.category}</span>
                  <h4 style="font-size:0.95rem; margin-top:0.2rem;">
                    <a href="#article/${r.id}" onclick="event.preventDefault(); openArticle('${r.id}')">${r.title}</a>
                  </h4>
                </div>
              `
                )
                .join("")}
            </div>
          </aside>
        </div>
      </div>
    `;
    return;
  }

  if (page === "research") {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-eyebrow">Inquiry &amp; Study Log</div>
          <h1 class="section-title" style="margin-bottom: 0.75rem;">Research &amp; Learning Journal</h1>
          <p class="section-desc" style="margin-bottom: 2.5rem;">
            A structured record of my ongoing research interests, reading syntheses, study questions, and learning notes. (Note: These represent independent study and inquiry areas, not formal institutional publications.)
          </p>
          <div class="cards-grid-3">
            ${RESEARCH_TOPICS.map(
              (item) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${item.status}</span>
                  <h3>${item.area}</h3>
                  <p>${item.description}</p>
                </div>
                <button class="btn btn-outline" onclick="filterByCategory('Research')" style="margin-top:1rem;">View Related Notes</button>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "projects") {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-eyebrow">Initiatives &amp; Experiments</div>
          <h1 class="section-title" style="margin-bottom: 0.75rem;">Projects &amp; Initiatives</h1>
          <p class="section-desc" style="margin-bottom: 2.5rem;">
            Personal writing initiatives, learning archives, and community knowledge projects built and maintained by Ibne Nur Akondo.
          </p>
          <div class="cards-grid-3">
            ${PROJECTS_LIST.map(
              (proj) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${proj.category}</span>
                  <h3>${proj.title}</h3>
                  <p>${proj.description}</p>
                </div>
                <a href="#${proj.targetPage}" class="btn btn-outline" onclick="event.preventDefault(); navigateTo('${proj.targetPage}')">${proj.linkText} →</a>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "resources") {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-eyebrow">Curated Library</div>
          <h1 class="section-title" style="margin-bottom: 0.75rem;">Recommended Resources for Learners &amp; Researchers</h1>
          <p class="section-desc" style="margin-bottom: 2.5rem;">
            Free, high-value platforms, reference tools, and educational websites that I use and recommend.
          </p>
          <div class="cards-grid-3">
            ${RESOURCES_LIST.map(
              (res) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${res.type}</span>
                  <h3>${res.title}</h3>
                  <p>${res.description}</p>
                </div>
                <a href="${res.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline">Open Resource ↗</a>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "discussion") {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="section-eyebrow">Thought Exchange</div>
          <h1 class="section-title" style="margin-bottom: 0.75rem;">Discussion &amp; Open Questions</h1>
          <p class="section-desc" style="margin-bottom: 2.5rem;">
            Meaningful learning happens through dialogue. Below are open questions I am currently reflecting on—feel free to share your perspective via the Contact page or article comments.
          </p>
          <div class="cards-grid-3">
            ${DISCUSSION_PROMPTS.map(
              (d) => `
              <div class="info-card">
                <div>
                  <span class="info-card-tag">${d.topic}</span>
                  <h3>${d.question}</h3>
                  <p class="bn-text" style="margin-top:0.5rem;">${d.bnQuestion}</p>
                </div>
                <a href="#contact" class="btn btn-outline" onclick="event.preventDefault(); navigateTo('contact')">Share Your Perspective →</a>
              </div>
            `
            ).join("")}
          </div>
        </div>
      </section>
    `;
    return;
  }

  if (page === "contact") {
    main.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="contact-grid">
            <div>
              <div class="section-eyebrow">Get in Touch</div>
              <h1 class="section-title" style="margin-bottom: 1rem;">Contact Ibne Nur Akondo</h1>
              <p>
                Whether you want to discuss an article, suggest a research topic, collaborate on an educational initiative, or simply say hello, feel free to send a message using the form.
              </p>
              <p class="bn-text">
                যেকোনো প্রবন্ধ, গবেষণা ভাবনা, শিক্ষামূলক উদ্যোগ বা মতামত জানাতে নিচের ফর্মটি ব্যবহার করে বার্তা পাঠাতে পারেন।
              </p>

              <div class="info-card" style="margin-top: 1.5rem;">
                <span class="info-card-tag">Direct Email Fallback</span>
                <p style="margin-bottom:0.5rem;">Prefer using your own email app directly?</p>
                <a href="mailto:${SITE_CONFIG.email}?subject=Hello%20Ibne%20Nur%20Akondo" style="font-weight:700; word-break:break-all;">
                  ✉️ ${SITE_CONFIG.email}
                </a>
                <p style="font-size:0.8rem; color:var(--text-light); margin-top:0.65rem; margin-bottom:0;">
                  (Replace <code>${SITE_CONFIG.email}</code> with your personal email address in settings.)
                </p>
              </div>
            </div>

            <div class="info-card" style="padding: 2rem;">
              <h2 style="margin-bottom: 1.25rem;">Send a Message</h2>
              <form id="contact-form" action="https://formsubmit.co/${SITE_CONFIG.email}" method="POST">
                <div class="form-group">
                  <label class="form-label" for="contact-name">Your Name *</label>
                  <input class="form-control" type="text" id="contact-name" name="name" required placeholder="Enter your full name" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="contact-email">Your Email *</label>
                  <input class="form-control" type="email" id="contact-email" name="email" required placeholder="you@example.com" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="contact-subject">Subject *</label>
                  <input class="form-control" type="text" id="contact-subject" name="_subject" required placeholder="Topic of your message" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="contact-message">Message *</label>
                  <textarea class="form-control" id="contact-message" name="message" rows="5" required placeholder="Write your message in English or বাংলা..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">Submit Message</button>
                <p style="font-size:0.78rem; color:var(--text-light); margin-top:0.75rem; margin-bottom:0;">
                  Note: On Blogger, the built-in Blogger Contact Form sends messages directly to your Google account inbox with zero third-party services. On standalone static hosting, this form uses FormSubmit.co or opens your email client as a fallback.
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;

    const form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        if (SITE_CONFIG.email.includes("example.com")) {
          e.preventDefault();
          const name = document.getElementById("contact-name").value;
          const subject = document.getElementById("contact-subject").value;
          const message = document.getElementById("contact-message").value;
          window.location.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("From: " + name + "\n\n" + message)}`;
        }
      });
    }
    return;
  }

  if (page === "privacy") {
    main.innerHTML = `
      <section class="section">
        <div class="container" style="max-width: 820px;">
          <div class="section-eyebrow">Policies &amp; Transparency</div>
          <h1 class="section-title" style="margin-bottom: 1.2rem;">Privacy Policy</h1>
          <div class="info-card" style="padding: 2rem;">
            <p><strong>Last Updated:</strong> October 2026</p>
            <p>Welcome to the personal website of <strong>Ibne Nur Akondo</strong>. Respecting the privacy of readers and visitors is a core priority of this platform.</p>
            <h3>1. Information You Voluntarily Provide</h3>
            <p>When you submit a message through the Contact Form or post a comment on an article, only the name, email address, and message content you explicitly enter are received so that I can respond to your inquiry.</p>
            <h3>2. Cookies &amp; Theme Preferences</h3>
            <p>This website stores your preferred reading theme (Light Mode or Dark Mode) locally in your browser using <code>localStorage</code>. If hosted on Google Blogger, Google may use standard platform cookies for security, spam prevention, and basic traffic statistics.</p>
            <h3>3. External Links</h3>
            <p>Articles and the Resources library may link to external educational websites. Please review the respective privacy policies of those third-party platforms when visiting them.</p>
            <h3>4. Contact</h3>
            <p>If you have any questions regarding this Privacy Policy, please reach out via the <a href="#contact" onclick="event.preventDefault(); navigateTo('contact')">Contact Page</a>.</p>
          </div>
        </div>
      </section>
    `;
  }
}
