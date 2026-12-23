/**
 * Ibne Nur Akondo — Personal Digital Home & Creator Studio
 * Full bilingual (English & বাংলা) publishing platform backed by Firebase Firestore & Google Sign-In.
 */

import {
  CATEGORIES,
  escapeHtml,
  sanitizeUrl,
  slugify,
  countWords,
  calculateReadingTime,
  formatDate,
  renderMarkdown,
  getArticleCoverSrc,
  buildSvgCoverDataUrl,
  validateArticlePayload,
  validateContactPayload,
  filterAndSortArticles,
  insertMarkdownSnippet,
} from './lib/content-utils.js';

import {
  DEFAULT_SITE_SETTINGS,
  STARTER_ARTICLES,
  STARTER_RESEARCH,
  STARTER_PROJECTS,
  STARTER_RESOURCES,
  STARTER_DISCUSSIONS,
} from './lib/seed-data.js';

import {
  initFirebase,
  isFirebaseReady,
  subscribeAuth,
  signInWithGoogle,
  logOut,
  checkIsAdmin,
  fetchSiteSettings,
  saveSiteSettings,
  fetchPublishedArticles,
  fetchAllArticlesAdmin,
  createArticle,
  updateArticle,
  deleteArticleDoc,
  fetchArticleComments,
  addArticleComment,
  deleteArticleComment,
  getArticleLikeState,
  toggleArticleLike,
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchResearch,
  createResearch,
  updateResearch,
  deleteResearch,
  fetchResources,
  createResource,
  updateResource,
  deleteResource,
  fetchDiscussions,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  fetchDiscussionResponses,
  addDiscussionResponse,
  deleteDiscussionResponse,
  fetchPrivateNotes,
  createPrivateNote,
  updatePrivateNote,
  deletePrivateNote,
  submitContactMessage,
  fetchContactMessages,
  setMessageStatus,
  deleteMessage,
  seedStarterContent,
} from './lib/firebase-client.js';

import { renderStudioAuthGate, renderStudioShell } from './lib/studio-ui.js';

// ---------- Application State ----------
const state = {
  currentPage: 'home',
  currentCategory: 'All',
  currentLang: 'all',
  currentSort: 'newest',
  currentSearchQuery: '',
  currentArticleId: null,
  resourceFilter: 'All',

  // Auth
  authLoading: true,
  user: null,
  isAdmin: false,
  cloudReady: false,

  // Data (defaults to starter editorial content; replaced seamlessly when Firestore docs exist)
  settings: { ...DEFAULT_SITE_SETTINGS },
  articles: [...STARTER_ARTICLES],
  cloudArticleCount: 0,
  research: [...STARTER_RESEARCH],
  projects: [...STARTER_PROJECTS],
  resources: [...STARTER_RESOURCES],
  discussions: [...STARTER_DISCUSSIONS],
  notes: [],
  messages: [],

  // Per-view dynamic maps
  articleComments: [],
  articleLikeState: { count: 0, liked: false },
  discussionResponses: {},
  bookmarks: loadBookmarks(),

  // Studio UI State
  studioTab: 'overview',
  editorState: createEmptyEditorState(),
  noteEditorState: createEmptyNoteState(),
  managerState: {
    articleFilter: 'all',
    articleSearch: '',
    inboxFilter: 'all',
    editingProject: null,
    editingResearch: null,
    editingResource: null,
    editingDiscussion: null,
  },
};

function createEmptyEditorState() {
  return {
    isNew: true,
    id: '',
    title: '',
    slug: '',
    category: 'Education',
    lang: 'en',
    status: 'draft',
    featured: false,
    tags: '',
    excerpt: '',
    content: '',
    coverPreset: 'navy',
    coverUrl: '',
    coverTitle: '',
    coverSubtitle: '',
    imageAlt: '',
    publishDate: new Date().toISOString().slice(0, 10),
    previewMode: 'split',
    slugTouched: false,
  };
}

function createEmptyNoteState() {
  return {
    id: '',
    title: '',
    category: 'Idea',
    content: '',
    pinned: false,
  };
}

function loadBookmarks() {
  try {
    const raw = localStorage.getItem('ina_bookmarks');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookmarks() {
  try {
    localStorage.setItem('ina_bookmarks', JSON.stringify(state.bookmarks));
  } catch {
    // ignore storage errors
  }
}

// ---------- UI Helpers ----------
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-leave');
    setTimeout(() => toast.remove(), 220);
  }, 3200);
}

function confirmAction({ title = 'Confirm Action', message = 'Are you sure?', okLabel = 'Delete' }) {
  return new Promise((resolve) => {
    const dialog = document.getElementById('confirm-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') {
      resolve(false);
      return;
    }
    document.getElementById('confirm-dialog-title').textContent = title;
    document.getElementById('confirm-dialog-message').textContent = message;
    const okBtn = document.getElementById('confirm-dialog-ok');
    const cancelBtn = document.getElementById('confirm-dialog-cancel');
    okBtn.textContent = okLabel;

    const cleanup = (result) => {
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      dialog.removeEventListener('cancel', onCancel);
      dialog.close();
      resolve(result);
    };
    const onOk = () => cleanup(true);
    const onCancel = () => cleanup(false);

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    dialog.addEventListener('cancel', onCancel);
    dialog.showModal();
  });
}

function applySiteIdentityChrome() {
  const s = state.settings;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };
  setText('topbar-owner', s.ownerName);
  setText('topbar-bn', `${s.ownerNameBn || ''} — শিক্ষা, গবেষণা, প্রযুক্তি ও চিন্তাশীলতার ডিজিটাল প্রাঙ্গণ`);
  setText('header-brand-name', s.ownerName);
  setText('footer-owner', s.ownerName);
  setText('footer-owner-bn', `${s.ownerNameBn || ''} — শিক্ষার্থী, লেখক ও ব্লগার`);
  setText('footer-copy-owner', s.ownerName);

  const setHref = (id, url) => {
    const el = document.getElementById(id);
    const safe = sanitizeUrl(url);
    if (el && safe) el.href = safe;
  };
  setHref('footer-social-fb', s.socialFacebook);
  setHref('footer-social-li', s.socialLinkedin);
  setHref('footer-social-gh', s.socialGithub);
  setHref('footer-social-x', s.socialX);
}

// ---------- Theme ----------
function initTheme() {
  const saved = localStorage.getItem('ina_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeButton(saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ina_theme', next);
  updateThemeButton(next);
}

function updateThemeButton(theme) {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  btn.innerHTML = theme === 'dark' ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
  refreshIcons();
}

// ---------- Cloud Sync ----------
async function loadPublicData() {
  if (!isFirebaseReady()) return;
  try {
    const [settings, articles, projects, research, resources, discussions] = await Promise.all([
      fetchSiteSettings().catch(() => null),
      fetchPublishedArticles(50).catch(() => []),
      fetchProjects().catch(() => []),
      fetchResearch().catch(() => []),
      fetchResources().catch(() => []),
      fetchDiscussions().catch(() => []),
    ]);

    if (settings) state.settings = { ...DEFAULT_SITE_SETTINGS, ...settings };
    state.cloudArticleCount = articles.length;
    if (articles.length > 0 && !state.isAdmin) {
      state.articles = articles;
    } else if (articles.length > 0 && state.isAdmin) {
      // Admin loader overrides with drafts too
    }
    if (projects.length > 0) state.projects = projects;
    if (research.length > 0) state.research = research;
    if (resources.length > 0) state.resources = resources;
    if (discussions.length > 0) state.discussions = discussions;

    applySiteIdentityChrome();
    renderCurrentView();
  } catch (err) {
    console.warn('Public cloud load fallback:', err);
  }
}

async function loadAdminData() {
  if (!isFirebaseReady() || !state.isAdmin || !state.user) return;
  try {
    const [allArticles, notes, messages, projects, research, resources, discussions, settings] =
      await Promise.all([
        fetchAllArticlesAdmin(100),
        fetchPrivateNotes(state.user.uid, 100),
        fetchContactMessages(100),
        fetchProjects(),
        fetchResearch(),
        fetchResources(),
        fetchDiscussions(),
        fetchSiteSettings(),
      ]);

    state.cloudArticleCount = allArticles.length;
    if (allArticles.length > 0) state.articles = allArticles;
    state.notes = notes;
    state.messages = messages;
    if (projects.length > 0) state.projects = projects;
    if (research.length > 0) state.research = research;
    if (resources.length > 0) state.resources = resources;
    if (discussions.length > 0) state.discussions = discussions;
    if (settings) state.settings = { ...DEFAULT_SITE_SETTINGS, ...settings };

    applySiteIdentityChrome();
    renderCurrentView();
  } catch (err) {
    console.error('Admin data load failed:', err);
    showToast('Could not load some studio items. Please try refreshing.', 'error');
  }
}

// ---------- Routing ----------
function navigateTo(page, updateHash = true) {
  state.currentPage = page;
  if (updateHash) {
    window.location.hash = page === 'home' ? '' : page;
  }
  const mainNav = document.getElementById('main-nav');
  if (mainNav) mainNav.classList.remove('open');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openArticle(articleId, updateHash = true) {
  state.currentArticleId = articleId;
  state.currentPage = 'article';
  state.articleComments = [];
  state.articleLikeState = { count: 0, liked: false };
  if (updateHash) {
    window.location.hash = `article/${articleId}`;
  }
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  loadArticleExtras(articleId);
}

async function loadArticleExtras(articleId) {
  if (!isFirebaseReady() || state.cloudArticleCount === 0) return;
  const article = state.articles.find((a) => a.id === articleId);
  if (!article || article.status !== 'published') return;
  try {
    const [comments, likeState] = await Promise.all([
      fetchArticleComments(articleId).catch(() => []),
      getArticleLikeState(articleId, state.user?.uid || null).catch(() => ({ count: 0, liked: false })),
    ]);
    if (state.currentPage === 'article' && state.currentArticleId === articleId) {
      state.articleComments = comments;
      state.articleLikeState = likeState;
      renderArticleInteractionWidgets();
    }
  } catch {
    // non-fatal
  }
}

async function loadDiscussionResponsesForPage() {
  if (!isFirebaseReady() || state.discussions.length === 0) return;
  for (const d of state.discussions) {
    try {
      const list = await fetchDiscussionResponses(d.id);
      state.discussionResponses[d.id] = list;
    } catch {
      // ignore if discussion not yet in cloud
    }
  }
  if (state.currentPage === 'discussion') {
    renderCurrentView();
  }
}

function handleRouteFromHash() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) {
    state.currentPage = 'home';
    renderCurrentView();
    return;
  }
  if (hash.startsWith('article/')) {
    const articleId = hash.replace('article/', '');
    openArticle(articleId, false);
    return;
  }
  if (hash.startsWith('category/')) {
    state.currentCategory = decodeURIComponent(hash.replace('category/', ''));
    state.currentPage = 'blog';
    renderCurrentView();
    return;
  }
  const validPages = ['home', 'about', 'blog', 'research', 'projects', 'resources', 'discussion', 'contact', 'privacy', 'bookmarks', 'studio'];
  state.currentPage = validPages.includes(hash) ? hash : 'home';
  renderCurrentView();
  if (state.currentPage === 'discussion') {
    loadDiscussionResponsesForPage();
  }
}

function updateActiveNav() {
  const page = state.currentPage;
  document.querySelectorAll('.nav-link').forEach((btn) => {
    const target = btn.getAttribute('data-page');
    btn.classList.toggle('active', target === page || (page === 'article' && target === 'blog'));
  });
  const studioBtn = document.getElementById('studio-nav-btn');
  if (studioBtn) studioBtn.classList.toggle('active', page === 'studio');

  const titles = {
    home: `${state.settings.ownerName} — ${state.settings.headline}`,
    about: `About — ${state.settings.ownerName}`,
    blog: `Blog & Essays — ${state.settings.ownerName}`,
    research: `Research & Learning — ${state.settings.ownerName}`,
    projects: `Projects — ${state.settings.ownerName}`,
    resources: `Resources Library — ${state.settings.ownerName}`,
    discussion: `Discussion — ${state.settings.ownerName}`,
    contact: `Contact — ${state.settings.ownerName}`,
    bookmarks: `Reading List — ${state.settings.ownerName}`,
    studio: `Creator Studio — ${state.settings.ownerName}`,
    privacy: `Privacy Policy — ${state.settings.ownerName}`,
  };

  if (page === 'article' && state.currentArticleId) {
    const post = state.articles.find((a) => a.id === state.currentArticleId);
    document.title = post ? `${post.title} — ${state.settings.ownerName}` : titles.blog;
  } else {
    document.title = titles[page] || titles.home;
  }
}

// ---------- Card Renderers ----------
function renderArticleCard(article) {
  const readTime = calculateReadingTime(article.content, article.lang);
  const isBn = article.lang === 'bn';
  const coverSrc = getArticleCoverSrc(article);
  const isSaved = state.bookmarks.includes(article.id);
  const safeId = escapeHtml(article.id);

  return `
    <article class="article-card">
      <a href="#article/${safeId}" class="article-thumb-link" data-action="open-article" data-id="${safeId}" aria-label="Read ${escapeHtml(article.title)}">
        <img class="article-thumb" src="${coverSrc}" alt="${escapeHtml(article.imageAlt || article.title)}" loading="lazy" />
      </a>
      <div class="article-body">
        <div class="article-meta">
          <span class="article-category-badge">${escapeHtml(article.category)}</span>
          <span>${escapeHtml(formatDate(article.publishDate, article.lang))}</span>
          <span>•</span>
          <span>${escapeHtml(readTime)}</span>
        </div>
        <h3 class="article-title ${isBn ? 'bn-text' : ''}">
          <a href="#article/${safeId}" data-action="open-article" data-id="${safeId}">${escapeHtml(article.title)}</a>
        </h3>
        <p class="article-excerpt ${isBn ? 'bn-text' : ''}">${escapeHtml(article.excerpt)}</p>
        <div class="article-footer">
          <a href="#article/${safeId}" data-action="open-article" data-id="${safeId}">
            ${isBn ? 'পুরো প্রবন্ধ পড়ুন →' : 'Read Article →'}
          </a>
          <button
            type="button"
            class="bookmark-icon-btn ${isSaved ? 'saved' : ''}"
            data-action="toggle-bookmark"
            data-id="${safeId}"
            aria-label="${isSaved ? 'Remove bookmark' : 'Save to reading list'}"
            title="${isSaved ? 'Saved' : 'Save for later'}"
          >
            <i data-lucide="bookmark"></i>
          </button>
        </div>
      </div>
    </article>
  `;
}

// ---------- Page Renderers ----------
function renderCurrentView() {
  updateActiveNav();
  const main = document.getElementById('main-content');
  if (!main) return;

  const progress = document.getElementById('reading-progress');
  if (progress) progress.style.width = '0%';

  const page = state.currentPage;
  if (page === 'home') main.innerHTML = renderHomePage();
  else if (page === 'about') main.innerHTML = renderAboutPage();
  else if (page === 'blog') main.innerHTML = renderBlogPage();
  else if (page === 'article') main.innerHTML = renderArticlePage();
  else if (page === 'research') main.innerHTML = renderResearchPage();
  else if (page === 'projects') main.innerHTML = renderProjectsPage();
  else if (page === 'resources') main.innerHTML = renderResourcesPage();
  else if (page === 'discussion') main.innerHTML = renderDiscussionPage();
  else if (page === 'contact') main.innerHTML = renderContactPage();
  else if (page === 'bookmarks') main.innerHTML = renderBookmarksPage();
  else if (page === 'privacy') main.innerHTML = renderPrivacyPage();
  else if (page === 'studio') main.innerHTML = renderStudioPage();

  bindDynamicPageEvents();
  refreshIcons();
}

function renderHomePage() {
  const s = state.settings;
  const published = filterAndSortArticles(state.articles, { status: 'published', sort: 'newest' });
  const featured = published.filter((a) => a.featured).slice(0, 3);
  const featuredList = featured.length > 0 ? featured : published.slice(0, 3);
  const latest = published.slice(0, 3);
  const safeAvatar = sanitizeUrl(s.avatarUrl);

  return `
    <section class="hero-section">
      <div class="container hero-grid">
        <div>
          <span class="hero-badge">${escapeHtml(s.heroBadge || 'Welcome to My Digital Home • স্বাগতম')}</span>
          <h1 class="hero-title">${escapeHtml(s.headline)}</h1>
          <p class="hero-intro">${escapeHtml(s.heroIntro)}</p>
          <div class="identity-pills" aria-label="Identity Pillars">
            <span class="identity-pill">Student</span>
            <span class="identity-pill">Writer &amp; Blogger</span>
            <span class="identity-pill">Research Enthusiast</span>
            <span class="identity-pill">Technology &amp; AI Learner</span>
            <span class="identity-pill">Education &amp; Social Development</span>
          </div>
          <div class="hero-cta-group">
            <button type="button" class="btn btn-primary" data-action="nav" data-page="blog">Explore Articles</button>
            <button type="button" class="btn btn-outline" data-action="nav" data-page="about">About ${escapeHtml(s.ownerName)}</button>
            ${
              state.isAdmin
                ? `<button type="button" class="btn btn-outline" data-action="new-article"><i data-lucide="pen-square"></i> Write New Post</button>`
                : ''
            }
          </div>
        </div>

        <aside class="hero-card" aria-label="Personal Profile Summary">
          ${
            safeAvatar
              ? `<img src="${escapeHtml(safeAvatar)}" alt="${escapeHtml(s.ownerName)}" class="profile-avatar-img" referrerPolicy="no-referrer" />`
              : `<div class="profile-monogram" aria-hidden="true">${escapeHtml((s.ownerName || 'INA').split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase())}</div>`
          }
          <h2>${escapeHtml(s.ownerName)}</h2>
          <div class="hero-card-role">${escapeHtml(s.heroRole || 'Student, Writer & Independent Learner')}</div>
          <blockquote class="hero-card-quote">"${escapeHtml(s.heroQuote)}"</blockquote>
          <p class="bn-text" style="font-size:0.9rem; color:var(--text-muted); margin-bottom:1rem;">${escapeHtml(s.heroNoteBn)}</p>
          <a href="#contact" data-action="nav" data-page="contact" style="font-weight:600; font-size:0.9rem;">Get in Touch &amp; Collaborate →</a>
        </aside>
      </div>
    </section>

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
          ${CATEGORIES.map((cat) => `<button type="button" class="topic-chip" data-action="filter-cat" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join('')}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Selected Writing</div>
            <h2 class="section-title">Featured Articles</h2>
          </div>
          <button type="button" class="btn btn-outline" data-action="nav" data-page="blog">View All Articles →</button>
        </div>
        <div class="articles-grid">
          ${featuredList.map(renderArticleCard).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Recent Publications</div>
            <h2 class="section-title">Latest Articles &amp; Essays</h2>
          </div>
          <a href="#blog" data-action="nav" data-page="blog" style="font-weight:600;">Browse Full Archive →</a>
        </div>
        <div class="articles-grid">
          ${latest.map(renderArticleCard).join('')}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Inquiry &amp; Study</div>
            <h2 class="section-title">Research &amp; Learning Interests</h2>
          </div>
          <a href="#research" data-action="nav" data-page="research" style="font-weight:600;">Open Learning Journal →</a>
        </div>
        <div class="cards-grid-3">
          ${state.research
            .slice(0, 4)
            .map(
              (item) => `
            <div class="info-card">
              <div>
                <span class="info-card-tag">${escapeHtml(item.status)}</span>
                <h3>${escapeHtml(item.area)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </div>
              <a href="#research" data-action="nav" data-page="research" style="font-weight:600; font-size:0.88rem;">Read Study Notes →</a>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Building &amp; Organizing</div>
            <h2 class="section-title">Projects &amp; Initiatives</h2>
          </div>
          <a href="#projects" data-action="nav" data-page="projects" style="font-weight:600;">All Projects →</a>
        </div>
        <div class="cards-grid-3">
          ${state.projects
            .slice(0, 3)
            .map(
              (proj) => `
            <div class="info-card">
              <div>
                <span class="info-card-tag">${escapeHtml(proj.category)}</span>
                <h3>${escapeHtml(proj.title)}</h3>
                <p>${escapeHtml(proj.description)}</p>
              </div>
              ${renderSafeProjectLink(proj)}
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Curated Shelf</div>
            <h2 class="section-title">Recommended Resources</h2>
          </div>
          <a href="#resources" data-action="nav" data-page="resources" style="font-weight:600;">Explore All Resources →</a>
        </div>
        <div class="cards-grid-3">
          ${state.resources
            .slice(0, 3)
            .map(
              (res) => `
            <div class="info-card">
              <div>
                <span class="info-card-tag">${escapeHtml(res.type)}</span>
                <h3>${escapeHtml(res.title)}</h3>
                <p>${escapeHtml(res.description)}</p>
              </div>
              <a href="${escapeHtml(sanitizeUrl(res.url) || '#resources')}" target="_blank" rel="noopener noreferrer" style="font-weight:600; font-size:0.88rem;">Visit Resource ↗</a>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="info-card" style="padding: 2.5rem; text-align: center; align-items: center;">
          <span class="info-card-tag">Connect &amp; Converse</span>
          <h2 style="font-size: 1.9rem; margin-bottom: 0.75rem;">Interested in Discussing Ideas, Research, or Learning Projects?</h2>
          <p style="max-width: 640px; margin-bottom: 1.5rem;">
            I always welcome thoughtful conversations with fellow students, readers, writers, and educators about education, technology, AI learning, and social development.
          </p>
          <div class="hero-cta-group" style="justify-content: center;">
            <button type="button" class="btn btn-primary" data-action="nav" data-page="contact">Send a Message</button>
            <button type="button" class="btn btn-outline" data-action="nav" data-page="discussion">Join the Discussion</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderSafeProjectLink(proj) {
  const label = escapeHtml(proj.linkText || 'Explore →');
  const url = String(proj.targetUrl || '').trim();
  if (url.startsWith('/#')) {
    const targetPage = url.slice(2);
    return `<a href="${escapeHtml(url)}" data-action="nav" data-page="${escapeHtml(targetPage)}" style="font-weight:600; font-size:0.88rem;">${label} →</a>`;
  }
  const safe = sanitizeUrl(url);
  if (safe) {
    return `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer" style="font-weight:600; font-size:0.88rem;">${label} ↗</a>`;
  }
  return `<a href="#projects" data-action="nav" data-page="projects" style="font-weight:600; font-size:0.88rem;">${label}</a>`;
}

function renderAboutPage() {
  const s = state.settings;
  const rendered = renderMarkdown(s.aboutBody || DEFAULT_SITE_SETTINGS.aboutBody);
  return `
    <section class="section">
      <div class="container" style="max-width: 860px;">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Personal Profile</div>
            <h1 class="section-title" style="font-size: 2.3rem;">${escapeHtml(s.aboutTitle || 'About Ibne Nur Akondo')}</h1>
          </div>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-outline btn-sm" data-action="studio-tab-nav" data-tab="settings"><i data-lucide="edit-3"></i> Edit Bio</button>`
              : ''
          }
        </div>
        <p class="bn-text" style="font-size: 1.05rem; color: var(--teal); font-weight: 600;">${escapeHtml(s.aboutSubtitleBn || '')}</p>
        <div class="info-card" style="margin-top: 1.25rem; padding: 2.2rem;">
          <div class="article-content">
            ${rendered.html}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderBlogPage() {
  const published = state.articles.filter((a) => a.status === 'published');
  const filtered = filterAndSortArticles(published, {
    category: state.currentCategory,
    lang: state.currentLang,
    query: state.currentSearchQuery,
    status: 'published',
    sort: state.currentSort,
  });

  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Writing &amp; Essays</div>
            <h1 class="section-title">Blog &amp; Article Archive</h1>
          </div>
          <div style="display:flex; gap:0.75rem; align-items:center; flex-wrap:wrap;">
            ${
              state.isAdmin
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="new-article"><i data-lucide="plus"></i> Write New Article</button>`
                : ''
            }
            <p class="section-desc">Articles in English and বাংলা across ${CATEGORIES.length} core categories.</p>
          </div>
        </div>

        <div class="blog-filter-panel">
          <div class="blog-filter-row">
            <input
              type="search"
              id="blog-inline-search"
              class="search-input"
              placeholder="Search articles by keyword, topic, or বাংলা..."
              value="${escapeHtml(state.currentSearchQuery)}"
              aria-label="Search blog articles"
            />
            <select id="blog-lang-select" class="form-control filter-select" aria-label="Filter by language">
              <option value="all" ${state.currentLang === 'all' ? 'selected' : ''}>All Languages</option>
              <option value="en" ${state.currentLang === 'en' ? 'selected' : ''}>English</option>
              <option value="bn" ${state.currentLang === 'bn' ? 'selected' : ''}>বাংলা</option>
            </select>
            <select id="blog-sort-select" class="form-control filter-select" aria-label="Sort articles">
              <option value="newest" ${state.currentSort === 'newest' ? 'selected' : ''}>Newest First</option>
              <option value="oldest" ${state.currentSort === 'oldest' ? 'selected' : ''}>Oldest First</option>
              <option value="title" ${state.currentSort === 'title' ? 'selected' : ''}>Title A–Z</option>
            </select>
            ${
              state.currentSearchQuery || state.currentCategory !== 'All' || state.currentLang !== 'all'
                ? `<button type="button" class="btn btn-outline btn-sm" data-action="reset-blog-filters">Reset</button>`
                : ''
            }
          </div>

          <div class="topics-grid" role="tablist" aria-label="Article Categories">
            <button type="button" class="topic-chip ${state.currentCategory === 'All' ? 'active' : ''}" data-action="filter-cat" data-cat="All">All (${published.length})</button>
            ${CATEGORIES.map((cat) => `<button type="button" class="topic-chip ${state.currentCategory === cat ? 'active' : ''}" data-action="filter-cat" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`).join('')}
          </div>
        </div>

        ${
          filtered.length > 0
            ? `<div class="articles-grid">${filtered.map(renderArticleCard).join('')}</div>`
            : `<div class="info-card" style="text-align:center; padding:3rem; align-items:center;">
                <h3>No matching articles found</h3>
                <p>Try clearing your filters or search keyword to browse all essays.</p>
                <button type="button" class="btn btn-primary" data-action="reset-blog-filters">Show All Articles</button>
              </div>`
        }
      </div>
    </section>
  `;
}

function renderArticlePage() {
  const pool = state.isAdmin ? state.articles : state.articles.filter((a) => a.status === 'published');
  const idx = pool.findIndex((a) => a.id === state.currentArticleId);
  const article = idx !== -1 ? pool[idx] : pool[0];
  if (!article) {
    return `<section class="section"><div class="container"><h1>Article not found</h1><button type="button" class="btn btn-primary" data-action="nav" data-page="blog">Back to Blog</button></div></section>`;
  }

  const prevArticle = idx > 0 ? pool[idx - 1] : null;
  const nextArticle = idx >= 0 && idx < pool.length - 1 ? pool[idx + 1] : null;
  const exactRelated = pool.filter(
    (a) => a.id !== article.id && (a.category === article.category || a.lang === article.lang)
  );
  const relatedIds = new Set(exactRelated.map((a) => a.id));
  const fallbackRelated = pool.filter((a) => a.id !== article.id && !relatedIds.has(a.id));
  const related = [...exactRelated, ...fallbackRelated].slice(0, 3);
  const { html, tocItems } = renderMarkdown(article.content);
  const readTime = calculateReadingTime(article.content, article.lang);
  const isBn = article.lang === 'bn';
  const coverSrc = getArticleCoverSrc(article);
  const isSaved = state.bookmarks.includes(article.id);
  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(article.title);

  return `
    <div class="container">
      <div class="reader-topbar">
        <a href="#blog" data-action="nav" data-page="blog" style="font-weight:600;">← Back to All Articles</a>
        <div class="studio-row-actions">
          <button type="button" class="btn btn-outline btn-sm ${isSaved ? 'active-save' : ''}" data-action="toggle-bookmark" data-id="${escapeHtml(article.id)}">
            <i data-lucide="bookmark"></i> ${isSaved ? 'Saved' : 'Save'}
          </button>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="edit-article" data-id="${escapeHtml(article.id)}"><i data-lucide="edit-3"></i> Edit Article</button>`
              : ''
          }
        </div>
      </div>

      <div class="article-reader-layout">
        <article class="article-Single-main">
          <div class="article-meta">
            ${article.status === 'draft' ? '<span class="status-tag status-draft">Draft</span>' : ''}
            <span class="article-category-badge">${escapeHtml(article.category)}</span>
            <span>${escapeHtml(formatDate(article.publishDate, article.lang))}</span>
            <span>•</span>
            <span>${escapeHtml(readTime)}</span>
            <span>•</span>
            <span>By <strong>${escapeHtml(article.authorName || state.settings.ownerName)}</strong></span>
          </div>

          <h1 class="${isBn ? 'bn-text' : ''}" style="font-size: clamp(1.75rem, 3vw, 2.4rem); margin: 0.75rem 0 1.25rem;">
            ${escapeHtml(article.title)}
          </h1>

          <img src="${coverSrc}" alt="${escapeHtml(article.imageAlt || article.title)}" class="reader-cover-img" />

          <div class="article-content ${isBn ? 'bn-text' : ''}">
            ${html}
          </div>

          ${
            Array.isArray(article.tags) && article.tags.length > 0
              ? `<div class="reader-tags">
                  <strong style="font-size:0.85rem;">Tags:</strong>
                  ${article.tags.map((t) => `<span class="identity-pill">#${escapeHtml(t)}</span>`).join('')}
                </div>`
              : ''
          }

          <!-- Reader Like & Share Bar -->
          <div class="reader-share-bar">
            <div id="article-like-mount">${renderLikeButtonHtml()}</div>
            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <a class="btn btn-outline btn-sm" href="https://www.facebook.com/sharer/sharer.php?u=${shareUrl}" target="_blank" rel="noopener noreferrer">Facebook</a>
              <a class="btn btn-outline btn-sm" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a class="btn btn-outline btn-sm" href="https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}" target="_blank" rel="noopener noreferrer">X</a>
              <button type="button" class="btn btn-outline btn-sm" data-action="copy-link">Copy Link</button>
            </div>
          </div>

          <!-- Comments Section -->
          <section id="article-comments-mount" class="comments-section" aria-label="Reader Comments">
            ${renderCommentsSectionHtml()}
          </section>

          <nav class="post-nav-grid" aria-label="Previous and Next Articles">
            <div>
              ${
                prevArticle
                  ? `<button type="button" class="post-nav-box" data-action="open-article" data-id="${escapeHtml(prevArticle.id)}">
                      <span class="post-nav-label">← Previous Article</span>
                      <strong>${escapeHtml(prevArticle.title)}</strong>
                    </button>`
                  : ''
              }
            </div>
            <div>
              ${
                nextArticle
                  ? `<button type="button" class="post-nav-box right" data-action="open-article" data-id="${escapeHtml(nextArticle.id)}">
                      <span class="post-nav-label">Next Article →</span>
                      <strong>${escapeHtml(nextArticle.title)}</strong>
                    </button>`
                  : ''
              }
            </div>
          </nav>
        </article>

        <aside>
          ${
            tocItems.length > 0
              ? `<div class="toc-box" style="margin-bottom: 1.5rem;">
                  <div class="toc-title">Table of Contents</div>
                  <ul class="toc-list">
                    ${tocItems
                      .map(
                        (item) => `
                      <li style="padding-left: ${item.level === 'h3' ? '0.85rem' : '0'};">
                        <a href="#${escapeHtml(item.id)}" data-action="scroll-toc" data-target="${escapeHtml(item.id)}">${escapeHtml(item.text)}</a>
                      </li>
                    `
                      )
                      .join('')}
                  </ul>
                </div>`
              : ''
          }
          <div class="toc-box">
            <div class="toc-title">Related Articles</div>
            ${related
              .map(
                (r) => `
              <div class="related-item">
                <span class="related-cat">${escapeHtml(r.category)}</span>
                <h4><a href="#article/${escapeHtml(r.id)}" data-action="open-article" data-id="${escapeHtml(r.id)}">${escapeHtml(r.title)}</a></h4>
              </div>
            `
              )
              .join('')}
          </div>
        </aside>
      </div>
    </div>
  `;
}

function renderLikeButtonHtml() {
  const { count, liked } = state.articleLikeState;
  return `
    <button type="button" class="btn btn-outline btn-sm like-btn ${liked ? 'liked' : ''}" data-action="toggle-like">
      <i data-lucide="heart"></i>
      <span>${liked ? 'Appreciated' : 'Appreciate'} (${count})</span>
    </button>
  `;
}

function renderCommentsSectionHtml() {
  const canInteract = state.cloudArticleCount > 0;
  return `
    <h2 style="font-size:1.35rem; margin-bottom:1rem;">Comments (${state.articleComments.length})</h2>
    ${
      !canInteract
        ? `<p class="studio-empty-note" style="margin-bottom:1rem;">Comments will open once starter articles are synced in Creator Studio.</p>`
        : state.user
          ? `
        <form id="comment-form" class="comment-form">
          <label class="form-label" for="comment-input">Share your thoughts as <strong>${escapeHtml(state.user.displayName || 'Reader')}</strong></label>
          <textarea id="comment-input" class="form-control" rows="3" maxlength="2500" required placeholder="Write a thoughtful comment in English or বাংলা..."></textarea>
          <div style="display:flex; justify-content:flex-end; margin-top:0.65rem;">
            <button type="submit" class="btn btn-primary btn-sm">Post Comment</button>
          </div>
        </form>
      `
          : `
        <div class="comment-signin-prompt">
          <span>Sign in with Google to join the conversation and leave a comment.</span>
          <button type="button" class="btn btn-outline btn-sm" data-action="login"><i data-lucide="log-in"></i> Sign in</button>
        </div>
      `
    }

    <div class="comments-list">
      ${
        state.articleComments.length > 0
          ? state.articleComments
              .map(
                (c) => `
            <div class="comment-card">
              <div class="comment-head">
                <strong>${escapeHtml(c.authorName)}</strong>
                <div style="display:flex; gap:0.6rem; align-items:center;">
                  <span class="studio-row-meta">${escapeHtml(formatDate(c.createdAt))}</span>
                  ${
                    state.isAdmin || (state.user && c.authorId === state.user.uid)
                      ? `<button type="button" class="btn-link danger-link" data-action="delete-comment" data-id="${escapeHtml(c.id)}">Delete</button>`
                      : ''
                  }
                </div>
              </div>
              <p style="margin:0; white-space:pre-wrap;">${escapeHtml(c.content)}</p>
            </div>
          `
              )
              .join('')
          : canInteract
            ? '<p class="studio-empty-note">No comments yet. Be the first to share your perspective.</p>'
            : ''
      }
    </div>
  `;
}

function renderArticleInteractionWidgets() {
  const likeMount = document.getElementById('article-like-mount');
  if (likeMount) likeMount.innerHTML = renderLikeButtonHtml();
  const commentsMount = document.getElementById('article-comments-mount');
  if (commentsMount) {
    commentsMount.innerHTML = renderCommentsSectionHtml();
    bindCommentForm();
  }
  refreshIcons();
}

function renderResearchPage() {
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Inquiry &amp; Study Log</div>
            <h1 class="section-title">Research &amp; Learning Journal</h1>
          </div>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="studio-tab-nav" data-tab="research"><i data-lucide="plus"></i> Manage Research</button>`
              : ''
          }
        </div>
        <p class="section-desc" style="margin-bottom: 2.2rem;">
          A structured record of ongoing research interests, reading syntheses, study questions, and learning notes.
        </p>
        <div class="cards-grid-3">
          ${state.research
            .map(
              (item) => `
            <div class="info-card">
              <div>
                <span class="info-card-tag">${escapeHtml(item.status)}</span>
                <h3>${escapeHtml(item.area)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-action="filter-cat" data-cat="${escapeHtml(item.relatedCategory || 'Research')}" style="margin-top:0.75rem;">View Related Notes</button>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderProjectsPage() {
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Initiatives &amp; Experiments</div>
            <h1 class="section-title">Projects &amp; Initiatives</h1>
          </div>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="studio-tab-nav" data-tab="projects"><i data-lucide="plus"></i> Manage Projects</button>`
              : ''
          }
        </div>
        <div class="cards-grid-3">
          ${state.projects
            .map(
              (proj) => `
            <div class="info-card">
              <div>
                <div class="article-meta" style="margin-bottom:0.4rem;">
                  <span class="info-card-tag" style="margin-bottom:0;">${escapeHtml(proj.category)}</span>
                  <span class="status-tag status-published">${escapeHtml(proj.status || 'Active')}</span>
                </div>
                <h3>${escapeHtml(proj.title)}</h3>
                <p>${escapeHtml(proj.description)}</p>
              </div>
              ${renderSafeProjectLink(proj)}
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderResourcesPage() {
  const types = ['All', ...new Set(state.resources.map((r) => r.type).filter(Boolean))];
  const filtered = state.resourceFilter === 'All'
    ? state.resources
    : state.resources.filter((r) => r.type === state.resourceFilter);

  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Curated Library</div>
            <h1 class="section-title">Recommended Resources</h1>
          </div>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="studio-tab-nav" data-tab="resources"><i data-lucide="plus"></i> Manage Resources</button>`
              : ''
          }
        </div>
        <div class="topics-grid" style="margin-bottom:1.75rem;">
          ${types.map((t) => `<button type="button" class="topic-chip ${state.resourceFilter === t ? 'active' : ''}" data-action="resource-filter" data-type="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
        </div>
        <div class="cards-grid-3">
          ${filtered
            .map(
              (res) => `
            <div class="info-card">
              <div>
                <span class="info-card-tag">${escapeHtml(res.type)}</span>
                <h3>${escapeHtml(res.title)}</h3>
                <p>${escapeHtml(res.description)}</p>
              </div>
              <a href="${escapeHtml(sanitizeUrl(res.url) || '#resources')}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Open Resource ↗</a>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderDiscussionPage() {
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Thought Exchange</div>
            <h1 class="section-title">Discussion &amp; Open Questions</h1>
          </div>
          ${
            state.isAdmin
              ? `<button type="button" class="btn btn-primary btn-sm" data-action="studio-tab-nav" data-tab="discussions"><i data-lucide="plus"></i> Manage Prompts</button>`
              : ''
          }
        </div>
        <p class="section-desc" style="margin-bottom: 2rem;">
          Share your thoughts directly below any prompt (sign in with Google to participate), or write via the Contact page.
        </p>
        <div class="discussion-stack">
          ${state.discussions
            .map((d) => {
              const responses = state.discussionResponses[d.id] || [];
              return `
              <div class="info-card discussion-card">
                <span class="info-card-tag">${escapeHtml(d.topic)}</span>
                <h2 style="font-size:1.3rem; margin-bottom:0.5rem;">${escapeHtml(d.question)}</h2>
                ${d.bnQuestion ? `<p class="bn-text" style="color:var(--text-muted);">${escapeHtml(d.bnQuestion)}</p>` : ''}

                <div class="discussion-responses">
                  ${responses
                    .map(
                      (r) => `
                    <div class="comment-card">
                      <div class="comment-head">
                        <strong>${escapeHtml(r.authorName)}</strong>
                        <div style="display:flex; gap:0.6rem; align-items:center;">
                          <span class="studio-row-meta">${escapeHtml(formatDate(r.createdAt))}</span>
                          ${
                            state.isAdmin || (state.user && r.authorId === state.user.uid)
                              ? `<button type="button" class="btn-link danger-link" data-action="delete-response" data-discussion="${escapeHtml(d.id)}" data-id="${escapeHtml(r.id)}">Delete</button>`
                              : ''
                          }
                        </div>
                      </div>
                      <p style="margin:0; white-space:pre-wrap;">${escapeHtml(r.content)}</p>
                    </div>
                  `
                    )
                    .join('')}

                  ${
                    state.user
                      ? `
                    <form class="discussion-reply-form" data-discussion-id="${escapeHtml(d.id)}">
                      <textarea class="form-control" rows="2" maxlength="2500" required placeholder="Share your perspective in English or বাংলা..." aria-label="Reply to ${escapeHtml(d.topic)}"></textarea>
                      <button type="submit" class="btn btn-outline btn-sm">Post Response</button>
                    </form>
                  `
                      : `<button type="button" class="btn btn-outline btn-sm" data-action="login"><i data-lucide="log-in"></i> Sign in to reply</button>`
                  }
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderContactPage() {
  const email = state.settings.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail;
  return `
    <section class="section">
      <div class="container">
        <div class="contact-grid">
          <div>
            <div class="section-eyebrow">Get in Touch</div>
            <h1 class="section-title" style="margin-bottom: 1rem;">Contact ${escapeHtml(state.settings.ownerName)}</h1>
            <p>
              Whether you want to discuss an article, suggest a research topic, collaborate on an educational initiative, or simply say hello, send a message directly to my Creator Studio Inbox.
            </p>
            <p class="bn-text">
              যেকোনো প্রবন্ধ, গবেষণা ভাবনা, শিক্ষামূলক উদ্যোগ বা মতামত জানাতে নিচের ফর্মটি ব্যবহার করে বার্তা পাঠাতে পারেন।
            </p>
            <div class="info-card" style="margin-top: 1.5rem;">
              <span class="info-card-tag">Direct Email</span>
              <a href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Hello ' + state.settings.ownerName)}" style="font-weight:700; word-break:break-all;">
                ${escapeHtml(email)}
              </a>
            </div>
          </div>

          <div class="info-card" style="padding: 2rem;">
            <h2 style="margin-bottom: 1.25rem;">Send a Message</h2>
            <div id="contact-feedback"></div>
            <form id="contact-form">
              <div class="form-group">
                <label class="form-label" for="contact-name">Your Name *</label>
                <input class="form-control" type="text" id="contact-name" maxlength="120" required placeholder="Enter your full name" />
              </div>
              <div class="form-group">
                <label class="form-label" for="contact-email">Your Email *</label>
                <input class="form-control" type="email" id="contact-email" maxlength="254" required placeholder="you@example.com" />
              </div>
              <div class="form-group">
                <label class="form-label" for="contact-subject">Subject *</label>
                <input class="form-control" type="text" id="contact-subject" maxlength="180" required placeholder="Topic of your message" />
              </div>
              <div class="form-group">
                <label class="form-label" for="contact-message">Message *</label>
                <textarea class="form-control" id="contact-message" rows="5" maxlength="4000" required placeholder="Write your message in English or বাংলা..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;" id="contact-submit-btn">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderBookmarksPage() {
  const savedArticles = state.articles.filter(
    (a) => a.status === 'published' && state.bookmarks.includes(a.id)
  );
  return `
    <section class="section">
      <div class="container">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Saved for Later</div>
            <h1 class="section-title">Your Reading List (${savedArticles.length})</h1>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-action="nav" data-page="blog">Browse All Articles</button>
        </div>
        ${
          savedArticles.length > 0
            ? `<div class="articles-grid">${savedArticles.map(renderArticleCard).join('')}</div>`
            : `<div class="info-card" style="text-align:center; padding:3rem; align-items:center;">
                <h3>Your reading list is empty</h3>
                <p>Click the bookmark icon on any article to save it here for offline-friendly return reading.</p>
                <button type="button" class="btn btn-primary" data-action="nav" data-page="blog">Explore Articles</button>
              </div>`
        }
      </div>
    </section>
  `;
}

function renderPrivacyPage() {
  return `
    <section class="section">
      <div class="container" style="max-width: 820px;">
        <div class="section-eyebrow">Policies &amp; Transparency</div>
        <h1 class="section-title" style="margin-bottom: 1.2rem;">Privacy Policy</h1>
        <div class="info-card" style="padding: 2rem;">
          <p><strong>Last Updated:</strong> December 2026</p>
          <p>Welcome to the personal website of <strong>${escapeHtml(state.settings.ownerName)}</strong>. Respecting reader privacy is a core principle of this platform.</p>
          <h3>1. Information You Provide</h3>
          <p>Contact form submissions are stored securely and readable only by the site owner so inquiries can be answered. Public comments and discussion responses display only your chosen display name and text—never your email address.</p>
          <h3>2. Local Preferences</h3>
          <p>Your theme preference (Light/Dark) and saved Reading List bookmarks are stored locally in your browser via <code>localStorage</code>.</p>
          <h3>3. Authentication</h3>
          <p>Optional Google Sign-In is used for participating in comments and discussions and for the site owner's private Creator Studio.</p>
          <h3>4. External Links</h3>
          <p>Articles and the Resources library may link to third-party educational sites. Please review their respective privacy policies.</p>
        </div>
      </div>
    </section>
  `;
}

function renderStudioPage() {
  if (!state.user || !state.isAdmin) {
    return renderStudioAuthGate({ user: state.user, authLoading: state.authLoading });
  }
  return renderStudioShell({
    activeTab: state.studioTab,
    user: state.user,
    data: {
      settings: state.settings,
      articles: state.articles,
      cloudArticleCount: state.cloudArticleCount,
      notes: state.notes,
      projects: state.projects,
      research: state.research,
      resources: state.resources,
      discussions: state.discussions,
      messages: state.messages,
    },
    editorState: state.editorState,
    noteEditorState: state.noteEditorState,
    managerState: state.managerState,
    cloudReady: state.cloudReady,
  });
}

// ---------- Event Bindings ----------
function bindCommentForm() {
  const form = document.getElementById('comment-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('comment-input');
    const text = input?.value.trim();
    if (!text || !state.user || !state.currentArticleId) return;
    try {
      await addArticleComment(state.currentArticleId, text, state.user);
      input.value = '';
      showToast('Comment posted!', 'success');
      await loadArticleExtras(state.currentArticleId);
    } catch {
      showToast('Could not post comment. Please try again.', 'error');
    }
  });
}

function bindDynamicPageEvents() {
  // Blog inline search & filters
  const inlineSearch = document.getElementById('blog-inline-search');
  if (inlineSearch) {
    inlineSearch.addEventListener('input', (e) => {
      state.currentSearchQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderCurrentView();
      const restored = document.getElementById('blog-inline-search');
      if (restored) {
        restored.focus();
        try {
          restored.setSelectionRange(pos, pos);
        } catch {
          // ignore
        }
      }
    });
  }
  const langSelect = document.getElementById('blog-lang-select');
  if (langSelect) {
    langSelect.addEventListener('change', (e) => {
      state.currentLang = e.target.value;
      renderCurrentView();
    });
  }
  const sortSelect = document.getElementById('blog-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.currentSort = e.target.value;
      renderCurrentView();
    });
  }

  // Article comment form
  bindCommentForm();

  // Discussion reply forms
  document.querySelectorAll('.discussion-reply-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.user) return;
      const discussionId = form.getAttribute('data-discussion-id');
      const textarea = form.querySelector('textarea');
      const text = textarea?.value.trim();
      if (!text || !discussionId) return;
      try {
        await addDiscussionResponse(discussionId, text, state.user);
        textarea.value = '';
        showToast('Response posted!', 'success');
        await loadDiscussionResponsesForPage();
      } catch {
        showToast('Could not post response. Make sure discussions are imported in Creator Studio.', 'error');
      }
    });
  });

  // Contact form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const feedback = document.getElementById('contact-feedback');
      const submitBtn = document.getElementById('contact-submit-btn');
      const payload = {
        name: document.getElementById('contact-name').value,
        email: document.getElementById('contact-email').value,
        subject: document.getElementById('contact-subject').value,
        message: document.getElementById('contact-message').value,
      };
      const check = validateContactPayload(payload);
      if (!check.valid) {
        feedback.innerHTML = `<div class="form-alert error">${escapeHtml(check.errors.join(' '))}</div>`;
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      try {
        if (isFirebaseReady()) {
          await submitContactMessage(check.data);
          contactForm.reset();
          feedback.innerHTML = `<div class="form-alert success">Thank you! Your message has been delivered to the inbox.</div>`;
          showToast('Message sent successfully!', 'success');
          if (state.isAdmin) {
            state.messages = await fetchContactMessages(100);
          }
        } else {
          feedback.innerHTML = `<div class="form-alert error">Cloud messaging is currently unavailable. Please use the direct email link.</div>`;
        }
      } catch {
        feedback.innerHTML = `<div class="form-alert error">Could not send message right now. Please try again or email directly.</div>`;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    });
  }

  // Studio-specific live bindings
  bindStudioEvents();
}

function syncEditorFromDom() {
  const ed = state.editorState;
  const val = (id) => document.getElementById(id)?.value;
  if (val('ed-title') !== undefined) ed.title = val('ed-title');
  if (val('ed-slug') !== undefined) ed.slug = val('ed-slug');
  if (val('ed-category') !== undefined) ed.category = val('ed-category');
  if (val('ed-lang') !== undefined) ed.lang = val('ed-lang');
  if (val('ed-date') !== undefined) ed.publishDate = val('ed-date');
  if (val('ed-tags') !== undefined) ed.tags = val('ed-tags');
  if (val('ed-excerpt') !== undefined) ed.excerpt = val('ed-excerpt');
  if (val('ed-content') !== undefined) ed.content = val('ed-content');
  if (val('ed-cover-url') !== undefined) ed.coverUrl = val('ed-cover-url');
  if (val('ed-cover-title') !== undefined) ed.coverTitle = val('ed-cover-title');
  if (val('ed-cover-subtitle') !== undefined) ed.coverSubtitle = val('ed-cover-subtitle');
  const featuredEl = document.getElementById('ed-featured');
  if (featuredEl) ed.featured = featuredEl.checked;
}

function updateLiveEditorPreview() {
  syncEditorFromDom();
  const ed = state.editorState;
  const preview = document.getElementById('ed-preview-body');
  if (preview) {
    const { html } = renderMarkdown(ed.content || '');
    preview.className = `article-content ${ed.lang === 'bn' ? 'bn-text' : ''}`;
    preview.innerHTML = html || '<p style="color:var(--text-light);">Your formatted article preview will appear here as you write.</p>';
  }
  const metric = document.getElementById('editor-word-count');
  if (metric) {
    metric.textContent = `${countWords(ed.content)} words • ${calculateReadingTime(ed.content, ed.lang)}`;
  }
  const coverImg = document.getElementById('ed-cover-preview');
  if (coverImg) {
    coverImg.src =
      ed.coverPreset === 'custom' && sanitizeUrl(ed.coverUrl)
        ? sanitizeUrl(ed.coverUrl)
        : buildSvgCoverDataUrl({
            title: ed.coverTitle || ed.title || 'Your Article Title',
            subtitle: ed.coverSubtitle || ed.category || 'Category',
            preset: ed.coverPreset === 'custom' ? 'navy' : ed.coverPreset,
          });
  }
}

async function handleSaveArticle(statusOverride) {
  syncEditorFromDom();
  const ed = state.editorState;
  const payloadInput = {
    ...ed,
    status: statusOverride || ed.status,
  };
  const check = validateArticlePayload(payloadInput);
  if (!check.valid) {
    showToast(check.errors[0], 'error');
    return;
  }
  try {
    let targetId = ed.isNew ? check.data.slug : ed.id;
    // Prevent overwriting an existing article silently when creating new
    if (ed.isNew && state.articles.some((a) => a.id === targetId)) {
      targetId = `${targetId}-${Date.now().toString(36).slice(-4)}`.slice(0, 128);
    }
    const docData = { ...check.data, slug: targetId };

    if (ed.isNew) {
      await createArticle(targetId, { ...docData, authorName: state.settings.ownerName }, state.user);
      ed.isNew = false;
      ed.id = targetId;
      ed.slug = targetId;
      ed.status = docData.status;
    } else {
      await updateArticle(targetId, { ...docData, authorName: state.settings.ownerName });
      ed.status = docData.status;
    }

    const all = await fetchAllArticlesAdmin(100);
    state.articles = all;
    state.cloudArticleCount = all.length;
    showToast(docData.status === 'published' ? 'Article published!' : 'Draft saved!', 'success');
    renderCurrentView();
  } catch (err) {
    console.error(err);
    showToast('Failed to save article. Please check your connection and permissions.', 'error');
  }
}

function bindStudioEvents() {
  if (state.currentPage !== 'studio' || !state.isAdmin) return;

  // Article editor live updates
  const titleEl = document.getElementById('ed-title');
  const slugEl = document.getElementById('ed-slug');
  if (titleEl) {
    titleEl.addEventListener('input', () => {
      if (state.editorState.isNew && !state.editorState.slugTouched && slugEl) {
        slugEl.value = slugify(titleEl.value, 'article');
      }
      updateLiveEditorPreview();
    });
  }
  if (slugEl) {
    slugEl.addEventListener('input', () => {
      state.editorState.slugTouched = true;
    });
  }
  ['ed-content', 'ed-cover-title', 'ed-cover-subtitle', 'ed-cover-url', 'ed-category', 'ed-lang'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateLiveEditorPreview);
    if (el && el.tagName === 'SELECT') el.addEventListener('change', updateLiveEditorPreview);
  });

  // Markdown toolbar buttons
  document.querySelectorAll('.tool-btn[data-md]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const textarea = document.getElementById('ed-content');
      if (!textarea) return;
      const type = btn.getAttribute('data-md');
      const { value, cursorPos } = insertMarkdownSnippet(
        textarea.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        type
      );
      textarea.value = value;
      textarea.focus();
      textarea.setSelectionRange(cursorPos, cursorPos);
      updateLiveEditorPreview();
    });
  });

  // Studio article search filter
  const studioSearch = document.getElementById('studio-article-search');
  if (studioSearch) {
    studioSearch.addEventListener('input', (e) => {
      state.managerState.articleSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderCurrentView();
      const restored = document.getElementById('studio-article-search');
      if (restored) {
        restored.focus();
        try {
          restored.setSelectionRange(pos, pos);
        } catch {
          // ignore
        }
      }
    });
  }

  // Note form
  const noteForm = document.getElementById('note-editor-form');
  if (noteForm) {
    noteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = document.getElementById('note-title').value.trim();
      const category = document.getElementById('note-category').value.trim() || 'Idea';
      const content = document.getElementById('note-content').value;
      const pinned = document.getElementById('note-pinned').checked;
      if (!title) {
        showToast('Note title is required.', 'error');
        return;
      }
      try {
        let id = state.noteEditorState.id;
        if (id) {
          await updatePrivateNote(id, { title, category, content, pinned });
        } else {
          id = `note-${slugify(title, 'idea').slice(0, 40)}-${Date.now().toString(36).slice(-5)}`;
          await createPrivateNote(id, { title, category, content, pinned }, state.user.uid);
        }
        state.notes = await fetchPrivateNotes(state.user.uid, 100);
        state.noteEditorState = { id, title, category, content, pinned };
        showToast('Private note saved!', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not save note.', 'error');
      }
    });
  }

  // Project form
  const projectForm = document.getElementById('project-form');
  if (projectForm) {
    projectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ed = state.managerState.editingProject;
      const data = {
        title: document.getElementById('proj-title').value.trim(),
        category: document.getElementById('proj-category').value.trim(),
        status: document.getElementById('proj-status').value,
        description: document.getElementById('proj-desc').value.trim(),
        linkText: document.getElementById('proj-link-text').value.trim() || 'Learn More',
        targetUrl: sanitizeUrl(document.getElementById('proj-url').value.trim()),
        sortOrder: Number(document.getElementById('proj-order').value) || 0,
      };
      try {
        if (ed?.id) {
          await updateProject(ed.id, data);
        } else {
          const id = `proj-${slugify(data.title, 'p').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
          await createProject(id, data);
        }
        state.managerState.editingProject = null;
        state.projects = await fetchProjects();
        showToast('Project saved!', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not save project.', 'error');
      }
    });
  }

  // Research form
  const researchForm = document.getElementById('research-form');
  if (researchForm) {
    researchForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ed = state.managerState.editingResearch;
      const data = {
        area: document.getElementById('res-area').value.trim(),
        status: document.getElementById('res-status').value.trim(),
        relatedCategory: document.getElementById('res-cat').value,
        description: document.getElementById('res-desc').value.trim(),
        sortOrder: Number(document.getElementById('res-order').value) || 0,
      };
      try {
        if (ed?.id) {
          await updateResearch(ed.id, data);
        } else {
          const id = `res-${slugify(data.area, 'r').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
          await createResearch(id, data);
        }
        state.managerState.editingResearch = null;
        state.research = await fetchResearch();
        showToast('Research track saved!', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not save research track.', 'error');
      }
    });
  }

  // Resource form
  const resourceForm = document.getElementById('resource-form');
  if (resourceForm) {
    resourceForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ed = state.managerState.editingResource;
      const url = sanitizeUrl(document.getElementById('rsrc-url').value.trim());
      if (!url) {
        showToast('Please enter a valid https:// or http:// URL.', 'error');
        return;
      }
      const data = {
        title: document.getElementById('rsrc-title').value.trim(),
        type: document.getElementById('rsrc-type').value.trim(),
        url,
        description: document.getElementById('rsrc-desc').value.trim(),
        sortOrder: Number(document.getElementById('rsrc-order').value) || 0,
      };
      try {
        if (ed?.id) {
          await updateResource(ed.id, data);
        } else {
          const id = `link-${slugify(data.title, 'l').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
          await createResource(id, data);
        }
        state.managerState.editingResource = null;
        state.resources = await fetchResources();
        showToast('Resource saved!', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not save resource.', 'error');
      }
    });
  }

  // Discussion form
  const discussionForm = document.getElementById('discussion-form');
  if (discussionForm) {
    discussionForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ed = state.managerState.editingDiscussion;
      const data = {
        topic: document.getElementById('disc-topic').value.trim(),
        question: document.getElementById('disc-q').value.trim(),
        bnQuestion: document.getElementById('disc-bn').value.trim(),
        sortOrder: Number(document.getElementById('disc-order').value) || 0,
      };
      try {
        if (ed?.id) {
          await updateDiscussion(ed.id, data);
        } else {
          const id = `disc-${slugify(data.topic, 'd').slice(0, 40)}-${Date.now().toString(36).slice(-4)}`;
          await createDiscussion(id, data);
        }
        state.managerState.editingDiscussion = null;
        state.discussions = await fetchDiscussions();
        showToast('Discussion prompt saved!', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not save discussion prompt.', 'error');
      }
    });
  }

  // Settings form
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) {
    settingsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        ownerName: document.getElementById('set-owner').value.trim(),
        ownerNameBn: document.getElementById('set-owner-bn').value.trim(),
        headline: document.getElementById('set-headline').value.trim(),
        heroBadge: document.getElementById('set-badge').value.trim(),
        heroIntro: document.getElementById('set-intro').value.trim(),
        heroRole: document.getElementById('set-role').value.trim(),
        avatarUrl: sanitizeUrl(document.getElementById('set-avatar').value.trim()),
        heroQuote: document.getElementById('set-quote').value.trim(),
        heroNoteBn: document.getElementById('set-note-bn').value.trim(),
        aboutTitle: document.getElementById('set-about-title').value.trim(),
        aboutSubtitleBn: document.getElementById('set-about-bn').value.trim(),
        aboutBody: document.getElementById('set-about-body').value.trim(),
        contactEmail: document.getElementById('set-email').value.trim(),
        socialFacebook: sanitizeUrl(document.getElementById('set-fb').value.trim()),
        socialLinkedin: sanitizeUrl(document.getElementById('set-li').value.trim()),
        socialGithub: sanitizeUrl(document.getElementById('set-gh').value.trim()),
        socialX: sanitizeUrl(document.getElementById('set-x').value.trim()),
      };
      try {
        await saveSiteSettings(payload);
        state.settings = { ...DEFAULT_SITE_SETTINGS, ...payload };
        applySiteIdentityChrome();
        showToast('Profile & site settings saved!', 'success');
      } catch {
        showToast('Could not save settings.', 'error');
      }
    });
  }
}

// ---------- Global Click Delegation ----------
function setupGlobalEvents() {
  document.addEventListener('click', async (e) => {
    // Top bar / footer data-nav links
    const navLink = e.target.closest('[data-nav]');
    if (navLink) {
      e.preventDefault();
      navigateTo(navLink.getAttribute('data-nav'));
      return;
    }

    // Footer category shortcuts
    const catLink = e.target.closest('[data-cat]');
    if (catLink && !catLink.hasAttribute('data-action')) {
      e.preventDefault();
      state.currentCategory = catLink.getAttribute('data-cat');
      state.currentSearchQuery = '';
      navigateTo('blog');
      return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.getAttribute('data-action');
    const id = actionEl.getAttribute('data-id');

    if (action === 'nav') {
      e.preventDefault();
      navigateTo(actionEl.getAttribute('data-page'));
    } else if (action === 'filter-cat') {
      e.preventDefault();
      state.currentCategory = actionEl.getAttribute('data-cat');
      state.currentSearchQuery = '';
      navigateTo('blog');
    } else if (action === 'reset-blog-filters') {
      state.currentCategory = 'All';
      state.currentLang = 'all';
      state.currentSort = 'newest';
      state.currentSearchQuery = '';
      renderCurrentView();
    } else if (action === 'resource-filter') {
      state.resourceFilter = actionEl.getAttribute('data-type');
      renderCurrentView();
    } else if (action === 'open-article') {
      e.preventDefault();
      openArticle(id);
    } else if (action === 'scroll-toc') {
      e.preventDefault();
      const target = document.getElementById(actionEl.getAttribute('data-target'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'copy-link') {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Article link copied!', 'success');
      } catch {
        showToast('Could not copy link.', 'error');
      }
    } else if (action === 'toggle-bookmark') {
      e.preventDefault();
      if (state.bookmarks.includes(id)) {
        state.bookmarks = state.bookmarks.filter((b) => b !== id);
        showToast('Removed from Reading List.');
      } else {
        state.bookmarks = [...state.bookmarks, id];
        showToast('Saved to Reading List!', 'success');
      }
      saveBookmarks();
      renderCurrentView();
    } else if (action === 'toggle-like') {
      if (!state.user) {
        showToast('Sign in with Google to appreciate articles.', 'info');
        return;
      }
      if (state.cloudArticleCount === 0) {
        showToast('Import starter content in Studio to enable cloud likes.', 'info');
        return;
      }
      try {
        const nextLiked = await toggleArticleLike(state.currentArticleId, state.user.uid, state.articleLikeState.liked);
        state.articleLikeState = {
          liked: nextLiked,
          count: Math.max(0, state.articleLikeState.count + (nextLiked ? 1 : -1)),
        };
        renderArticleInteractionWidgets();
      } catch {
        showToast('Could not update appreciation right now.', 'error');
      }
    } else if (action === 'delete-comment') {
      const ok = await confirmAction({ title: 'Delete Comment', message: 'Remove this comment permanently?' });
      if (!ok) return;
      try {
        await deleteArticleComment(state.currentArticleId, id);
        showToast('Comment removed.', 'success');
        await loadArticleExtras(state.currentArticleId);
      } catch {
        showToast('Could not delete comment.', 'error');
      }
    } else if (action === 'delete-response') {
      const ok = await confirmAction({ title: 'Delete Response', message: 'Remove this discussion response?' });
      if (!ok) return;
      try {
        await deleteDiscussionResponse(actionEl.getAttribute('data-discussion'), id);
        showToast('Response removed.', 'success');
        await loadDiscussionResponsesForPage();
      } catch {
        showToast('Could not delete response.', 'error');
      }
    } else if (action === 'login') {
      try {
        await signInWithGoogle();
        showToast('Signed in successfully!', 'success');
      } catch (err) {
        if (err?.code !== 'auth/popup-closed-by-user') {
          showToast('Sign-in failed. Please try again.', 'error');
        }
      }
    } else if (action === 'logout') {
      await logOut();
      state.isAdmin = false;
      state.notes = [];
      state.messages = [];
      showToast('Signed out.');
      navigateTo('home');
    } else if (action === 'studio-tab') {
      state.studioTab = actionEl.getAttribute('data-tab');
      renderCurrentView();
    } else if (action === 'studio-tab-nav') {
      state.studioTab = actionEl.getAttribute('data-tab');
      navigateTo('studio');
    } else if (action === 'new-article') {
      state.editorState = createEmptyEditorState();
      state.studioTab = 'editor';
      navigateTo('studio');
    } else if (action === 'edit-article') {
      const found = state.articles.find((a) => a.id === id);
      if (!found) return;
      state.editorState = {
        isNew: false,
        id: found.id,
        title: found.title || '',
        slug: found.slug || found.id,
        category: found.category || 'Education',
        lang: found.lang || 'en',
        status: found.status || 'draft',
        featured: Boolean(found.featured),
        tags: Array.isArray(found.tags) ? found.tags.join(', ') : '',
        excerpt: found.excerpt || '',
        content: found.content || '',
        coverPreset: found.coverPreset || 'navy',
        coverUrl: found.coverUrl || '',
        coverTitle: found.coverTitle || '',
        coverSubtitle: found.coverSubtitle || '',
        imageAlt: found.imageAlt || '',
        publishDate: found.publishDate || new Date().toISOString().slice(0, 10),
        previewMode: 'split',
        slugTouched: true,
      };
      state.studioTab = 'editor';
      navigateTo('studio');
    } else if (action === 'view-article-from-editor') {
      openArticle(id);
    } else if (action === 'editor-mode') {
      syncEditorFromDom();
      state.editorState.previewMode = actionEl.getAttribute('data-mode');
      renderCurrentView();
    } else if (action === 'cover-preset') {
      syncEditorFromDom();
      state.editorState.coverPreset = actionEl.getAttribute('data-preset');
      renderCurrentView();
    } else if (action === 'save-article') {
      await handleSaveArticle(actionEl.getAttribute('data-status'));
    } else if (action === 'toggle-publish') {
      const art = state.articles.find((a) => a.id === id);
      if (!art) return;
      const nextStatus = art.status === 'published' ? 'draft' : 'published';
      try {
        await updateArticle(id, { status: nextStatus });
        state.articles = await fetchAllArticlesAdmin(100);
        showToast(nextStatus === 'published' ? 'Article published!' : 'Moved to drafts.', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not change status.', 'error');
      }
    } else if (action === 'delete-article') {
      const ok = await confirmAction({ title: 'Delete Article', message: 'This will permanently delete this article.' });
      if (!ok) return;
      try {
        await deleteArticleDoc(id);
        state.articles = await fetchAllArticlesAdmin(100);
        state.cloudArticleCount = state.articles.length;
        if (state.studioTab === 'editor') state.studioTab = 'articles';
        showToast('Article deleted.', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not delete article.', 'error');
      }
    } else if (action === 'studio-article-filter') {
      state.managerState.articleFilter = actionEl.getAttribute('data-filter');
      renderCurrentView();
    } else if (action === 'new-note') {
      state.noteEditorState = createEmptyNoteState();
      renderCurrentView();
    } else if (action === 'select-note') {
      const note = state.notes.find((n) => n.id === id);
      if (note) {
        state.noteEditorState = { ...note };
        renderCurrentView();
      }
    } else if (action === 'delete-note') {
      const ok = await confirmAction({ title: 'Delete Note', message: 'Delete this private note?' });
      if (!ok) return;
      try {
        await deletePrivateNote(id);
        state.notes = await fetchPrivateNotes(state.user.uid, 100);
        state.noteEditorState = createEmptyNoteState();
        showToast('Note deleted.', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not delete note.', 'error');
      }
    } else if (action === 'convert-note-to-article') {
      const title = document.getElementById('note-title')?.value.trim() || state.noteEditorState.title;
      const content = document.getElementById('note-content')?.value || state.noteEditorState.content;
      const isBn = /[\u0980-\u09FF]/.test(`${title} ${content}`);
      state.editorState = {
        ...createEmptyEditorState(),
        title,
        slug: slugify(title, 'draft'),
        lang: isBn ? 'bn' : 'en',
        content,
      };
      state.studioTab = 'editor';
      showToast('Note copied into a new article draft!', 'success');
      renderCurrentView();
    } else if (action === 'edit-item') {
      const type = actionEl.getAttribute('data-type');
      const map = { project: ['projects', 'editingProject'], research: ['research', 'editingResearch'], resource: ['resources', 'editingResource'], discussion: ['discussions', 'editingDiscussion'] };
      const pair = map[type];
      if (!pair) return;
      const found = state[pair[0]].find((item) => item.id === id);
      if (found) {
        state.managerState[pair[1]] = { ...found };
        renderCurrentView();
      }
    } else if (action === 'cancel-edit-item') {
      const type = actionEl.getAttribute('data-type');
      const keyMap = { project: 'editingProject', research: 'editingResearch', resource: 'editingResource', discussion: 'editingDiscussion' };
      if (keyMap[type]) {
        state.managerState[keyMap[type]] = null;
        renderCurrentView();
      }
    } else if (action === 'delete-item') {
      const type = actionEl.getAttribute('data-type');
      const ok = await confirmAction({ title: `Delete ${type}`, message: `Remove this ${type} permanently?` });
      if (!ok) return;
      try {
        if (type === 'project') {
          await deleteProject(id);
          state.projects = await fetchProjects();
        } else if (type === 'research') {
          await deleteResearch(id);
          state.research = await fetchResearch();
        } else if (type === 'resource') {
          await deleteResource(id);
          state.resources = await fetchResources();
        } else if (type === 'discussion') {
          await deleteDiscussion(id);
          state.discussions = await fetchDiscussions();
        }
        showToast('Item deleted.', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not delete item.', 'error');
      }
    } else if (action === 'inbox-filter') {
      state.managerState.inboxFilter = actionEl.getAttribute('data-filter');
      renderCurrentView();
    } else if (action === 'toggle-message-read') {
      const msg = state.messages.find((m) => m.id === id);
      if (!msg) return;
      try {
        await setMessageStatus(id, msg.status === 'unread' ? 'read' : 'unread');
        state.messages = await fetchContactMessages(100);
        renderCurrentView();
      } catch {
        showToast('Could not update message status.', 'error');
      }
    } else if (action === 'delete-message') {
      const ok = await confirmAction({ title: 'Delete Message', message: 'Delete this contact message permanently?' });
      if (!ok) return;
      try {
        await deleteMessage(id);
        state.messages = await fetchContactMessages(100);
        showToast('Message deleted.', 'success');
        renderCurrentView();
      } catch {
        showToast('Could not delete message.', 'error');
      }
    } else if (action === 'seed-cloud') {
      try {
        actionEl.disabled = true;
        actionEl.textContent = 'Importing...';
        await seedStarterContent(
          {
            settings: DEFAULT_SITE_SETTINGS,
            articles: STARTER_ARTICLES,
            projects: STARTER_PROJECTS,
            research: STARTER_RESEARCH,
            resources: STARTER_RESOURCES,
            discussions: STARTER_DISCUSSIONS,
          },
          state.user
        );
        showToast('Starter content imported to cloud!', 'success');
        await loadAdminData();
      } catch {
        showToast('Could not import starter content.', 'error');
      } finally {
        actionEl.disabled = false;
      }
    } else if (action === 'export-backup') {
      const backup = {
        exportedAt: new Date().toISOString(),
        settings: state.settings,
        articles: state.articles,
        notes: state.notes,
        projects: state.projects,
        research: state.research,
        resources: state.resources,
        discussions: state.discussions,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ibne-nur-akondo-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup JSON downloaded!', 'success');
    }
  });

  // Header nav buttons
  document.querySelectorAll('.main-nav .nav-link').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-page')));
  });
  document.getElementById('studio-nav-btn')?.addEventListener('click', () => navigateTo('studio'));
  document.getElementById('bookmarks-nav-btn')?.addEventListener('click', () => navigateTo('bookmarks'));
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);

  // Search drawer toggle & submit
  const searchBtn = document.getElementById('search-toggle-btn');
  const searchDrawer = document.getElementById('search-drawer');
  const searchInput = document.getElementById('global-search-input');
  searchBtn?.addEventListener('click', () => {
    searchDrawer?.classList.toggle('open');
    if (searchDrawer?.classList.contains('open')) searchInput?.focus();
  });
  document.getElementById('global-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.currentSearchQuery = searchInput?.value.trim() || '';
    searchDrawer?.classList.remove('open');
    navigateTo('blog');
  });

  // Mobile menu
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  mobileBtn?.addEventListener('click', () => {
    const isOpen = mainNav?.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  // Keyboard shortcut Ctrl/Cmd + S inside Article Editor
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      if (state.currentPage === 'studio' && state.isAdmin && state.studioTab === 'editor') {
        e.preventDefault();
        handleSaveArticle(state.editorState.status || 'draft');
      }
    }
  });

  // Reading progress bar on scroll
  window.addEventListener('scroll', () => {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;
    if (state.currentPage !== 'article') {
      bar.style.width = '0%';
      return;
    }
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    bar.style.width = `${pct}%`;
  }, { passive: true });

  window.addEventListener('hashchange', handleRouteFromHash);
}

// ---------- Boot ----------
async function boot() {
  initTheme();
  setupGlobalEvents();
  applySiteIdentityChrome();
  handleRouteFromHash();

  const fb = await initFirebase();
  state.cloudReady = fb.ready;

  if (!fb.ready) {
    state.authLoading = false;
    renderCurrentView();
    return;
  }

  subscribeAuth(async (user) => {
    state.user = user;
    state.authLoading = false;
    if (user) {
      state.isAdmin = await checkIsAdmin(user);
      if (state.isAdmin) {
        await loadAdminData();
        return;
      }
    } else {
      state.isAdmin = false;
      state.notes = [];
      state.messages = [];
    }
    await loadPublicData();
  });
}

boot();
