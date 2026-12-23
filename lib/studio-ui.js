/**
 * Creator Studio UI renderers for Ibne Nur Akondo's personal publishing platform.
 * Pure template generators that return accessible HTML strings with strict escaping.
 */

import {
  CATEGORIES,
  COVER_PRESETS,
  escapeHtml,
  countWords,
  calculateReadingTime,
  formatDate,
  renderMarkdown,
  buildSvgCoverDataUrl,
  sanitizeUrl,
} from './content-utils.js';

export function renderStudioAuthGate({ user, authLoading }) {
  if (authLoading) {
    return `
      <section class="section">
        <div class="container" style="max-width: 640px;">
          <div class="studio-auth-card">
            <div class="section-eyebrow">Creator Studio</div>
            <h1>Loading account status...</h1>
            <p class="text-muted-line">Please wait while your sign-in session is verified.</p>
          </div>
        </div>
      </section>
    `;
  }

  if (user) {
    // Signed in as a regular reader (non-admin)
    return `
      <section class="section">
        <div class="container" style="max-width: 720px;">
          <div class="studio-auth-card">
            <span class="article-category-badge">Reader Account</span>
            <h1 style="margin-top:0.75rem;">Welcome, ${escapeHtml(user.displayName || 'Reader')}</h1>
            <p>
              You are signed in as a reader. You can leave comments on articles, share perspectives in Discussions, and save articles to your Reading List.
            </p>
            <p class="bn-text" style="color:var(--text-muted); font-size:0.95rem;">
              আপনি পাঠক হিসেবে সাইন-ইন করেছেন। লেখা প্রকাশ ও ওয়েবসাইট পরিচালনা শুধুমাত্র ওয়েবসাইটের মালিকের (Admin) জন্য সংরক্ষিত।
            </p>
            <div class="studio-auth-actions">
              <button type="button" class="btn btn-primary" data-action="nav" data-page="blog">Browse Articles</button>
              <button type="button" class="btn btn-outline" data-action="nav" data-page="bookmarks">My Reading List</button>
              <button type="button" class="btn btn-outline" data-action="logout">Sign Out</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  return `
    <section class="section">
      <div class="container" style="max-width: 760px;">
        <div class="studio-auth-card">
          <div class="section-eyebrow">Personal Publishing &amp; Management</div>
          <h1 style="font-size: clamp(1.75rem, 3vw, 2.3rem); margin-bottom: 0.75rem;">Creator Studio</h1>
          <p style="font-size: 1.02rem;">
            Sign in with your Google account to write and publish bilingual articles (English &amp; বাংলা), keep private notes, manage projects, research notes, resources, discussions, profile settings, and read contact messages.
          </p>
          <p class="bn-text" style="color:var(--text-muted); font-size: 0.96rem;">
            নিজের লেখা লেখা ও প্রকাশ করা, ড্রাফট ও প্রাইভেট নোট রাখা, প্রজেক্ট, রিসোর্স, প্রোফাইল তথ্য এডিট করা এবং পাঠকদের মেসেজ দেখতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
          </p>

          <div class="studio-feature-grid">
            <div class="studio-feature-item">
              <i data-lucide="pen-square"></i>
              <strong>Writing Studio</strong>
              <span>Rich Markdown editor, live preview, Bengali &amp; English</span>
            </div>
            <div class="studio-feature-item">
              <i data-lucide="notebook-pen"></i>
              <strong>Private Notes</strong>
              <span>Capture ideas &amp; turn any note into an article draft</span>
            </div>
            <div class="studio-feature-item">
              <i data-lucide="layers"></i>
              <strong>Manage Everything</strong>
              <span>Projects, research, resources, discussions &amp; bio</span>
            </div>
            <div class="studio-feature-item">
              <i data-lucide="inbox"></i>
              <strong>Reader Inbox</strong>
              <span>Read &amp; organize contact form messages securely</span>
            </div>
          </div>

          <div class="studio-auth-actions">
            <button type="button" class="btn btn-primary" data-action="login">
              <i data-lucide="log-in"></i> Sign in with Google
            </button>
            <button type="button" class="btn btn-outline" data-action="nav" data-page="home">Back to Website</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderStudioShell({ activeTab, user, data, editorState, noteEditorState, managerState, cloudReady }) {
  const publishedCount = data.articles.filter((a) => a.status === 'published').length;
  const draftCount = data.articles.filter((a) => a.status === 'draft').length;
  const unreadCount = data.messages.filter((m) => m.status === 'unread').length;

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'editor', label: 'Write Article', icon: 'pen-square' },
    { id: 'articles', label: 'Articles', icon: 'file-text', badge: data.articles.length },
    { id: 'notes', label: 'Private Notes', icon: 'notebook-pen', badge: data.notes.length },
    { id: 'projects', label: 'Projects', icon: 'folder-kanban', badge: data.projects.length },
    { id: 'research', label: 'Research', icon: 'microscope', badge: data.research.length },
    { id: 'resources', label: 'Resources', icon: 'book-marked', badge: data.resources.length },
    { id: 'discussions', label: 'Discussions', icon: 'messages-square', badge: data.discussions.length },
    { id: 'inbox', label: 'Inbox', icon: 'inbox', badge: unreadCount || undefined, highlight: unreadCount > 0 },
    { id: 'settings', label: 'Profile & Settings', icon: 'settings' },
  ];

  let tabBody = '';
  if (activeTab === 'overview') {
    tabBody = renderOverviewTab({ publishedCount, draftCount, unreadCount, data, cloudReady });
  } else if (activeTab === 'editor') {
    tabBody = renderArticleEditorTab(editorState);
  } else if (activeTab === 'articles') {
    tabBody = renderArticlesListTab(data.articles, managerState);
  } else if (activeTab === 'notes') {
    tabBody = renderNotesTab(data.notes, noteEditorState);
  } else if (activeTab === 'projects') {
    tabBody = renderProjectsManagerTab(data.projects, managerState.editingProject);
  } else if (activeTab === 'research') {
    tabBody = renderResearchManagerTab(data.research, managerState.editingResearch);
  } else if (activeTab === 'resources') {
    tabBody = renderResourcesManagerTab(data.resources, managerState.editingResource);
  } else if (activeTab === 'discussions') {
    tabBody = renderDiscussionsManagerTab(data.discussions, managerState.editingDiscussion);
  } else if (activeTab === 'inbox') {
    tabBody = renderInboxTab(data.messages, managerState.inboxFilter || 'all');
  } else if (activeTab === 'settings') {
    tabBody = renderSettingsTab(data.settings);
  }

  return `
    <section class="studio-section">
      <div class="container studio-layout">
        <aside class="studio-sidebar" aria-label="Creator Studio Navigation">
          <div class="studio-owner-box">
            <div class="studio-owner-avatar">${escapeHtml((user.displayName || 'I').charAt(0).toUpperCase())}</div>
            <div class="studio-owner-meta">
              <strong>${escapeHtml(user.displayName || 'Site Owner')}</strong>
              <span>Owner Studio</span>
            </div>
          </div>

          <nav class="studio-nav">
            ${navItems
              .map(
                (item) => `
              <button
                type="button"
                class="studio-nav-btn ${activeTab === item.id ? 'active' : ''}"
                data-action="studio-tab"
                data-tab="${item.id}"
              >
                <span class="studio-nav-label"><i data-lucide="${item.icon}"></i> ${escapeHtml(item.label)}</span>
                ${item.badge !== undefined ? `<span class="studio-nav-count ${item.highlight ? 'urgent' : ''}">${item.badge}</span>` : ''}
              </button>
            `
              )
              .join('')}
          </nav>

          <div class="studio-sidebar-footer">
            <button type="button" class="btn btn-outline studio-full-btn" data-action="nav" data-page="home">
              <i data-lucide="external-link"></i> View Live Site
            </button>
            <button type="button" class="btn btn-ghost studio-full-btn" data-action="logout">
              <i data-lucide="log-out"></i> Sign Out
            </button>
          </div>
        </aside>

        <div class="studio-workspace">
          ${tabBody}
        </div>
      </div>
    </section>
  `;
}

function renderOverviewTab({ publishedCount, draftCount, unreadCount, data, cloudReady }) {
  const recentDrafts = data.articles.filter((a) => a.status === 'draft').slice(0, 3);
  const recentMessages = data.messages.slice(0, 3);
  const needsSeed = cloudReady && data.cloudArticleCount === 0;

  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Dashboard • ড্যাশবোর্ড</div>
        <h1>Creator Studio Overview</h1>
        <p class="studio-subtitle">Write, organize, and manage everything on your personal website in one calm workspace.</p>
      </div>
      <div class="studio-header-actions">
        <button type="button" class="btn btn-primary" data-action="new-article">
          <i data-lucide="plus"></i> New Article
        </button>
      </div>
    </div>

    ${
      needsSeed
        ? `
      <div class="studio-callout">
        <div>
          <strong>Initialize Your Cloud Content</strong>
          <p style="margin:0.25rem 0 0; font-size:0.9rem;">Your cloud database is currently empty. Click once to import your starter bilingual articles, profile, research notes, projects, resources, and discussion prompts so you can edit them directly.</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="seed-cloud">
          <i data-lucide="database"></i> Import Starter Content
        </button>
      </div>
    `
        : ''
    }

    <div class="studio-stats-grid">
      <div class="studio-stat-card">
        <span class="studio-stat-label">Published Articles</span>
        <strong class="studio-stat-value">${publishedCount}</strong>
      </div>
      <div class="studio-stat-card">
        <span class="studio-stat-label">Drafts</span>
        <strong class="studio-stat-value">${draftCount}</strong>
      </div>
      <div class="studio-stat-card">
        <span class="studio-stat-label">Private Notes</span>
        <strong class="studio-stat-value">${data.notes.length}</strong>
      </div>
      <div class="studio-stat-card">
        <span class="studio-stat-label">Unread Messages</span>
        <strong class="studio-stat-value ${unreadCount > 0 ? 'accent' : ''}">${unreadCount}</strong>
      </div>
    </div>

    <div class="studio-quick-actions">
      <button type="button" class="studio-quick-btn" data-action="new-article">
        <i data-lucide="pen-square"></i> Write a New Post
      </button>
      <button type="button" class="studio-quick-btn" data-action="studio-tab" data-tab="notes">
        <i data-lucide="notebook-pen"></i> Capture a Note
      </button>
      <button type="button" class="studio-quick-btn" data-action="studio-tab" data-tab="projects">
        <i data-lucide="folder-plus"></i> Add Project
      </button>
      <button type="button" class="studio-quick-btn" data-action="studio-tab" data-tab="resources">
        <i data-lucide="bookmark-plus"></i> Add Resource
      </button>
      <button type="button" class="studio-quick-btn" data-action="studio-tab" data-tab="settings">
        <i data-lucide="user-pen"></i> Edit Bio &amp; Profile
      </button>
      <button type="button" class="studio-quick-btn" data-action="export-backup">
        <i data-lucide="download"></i> Export Backup JSON
      </button>
    </div>

    <div class="studio-two-col">
      <div class="studio-panel">
        <div class="studio-panel-head">
          <h2>Recent Drafts</h2>
          <button type="button" class="btn-link" data-action="studio-tab" data-tab="articles">View All →</button>
        </div>
        ${
          recentDrafts.length > 0
            ? recentDrafts
                .map(
                  (d) => `
              <div class="studio-list-row">
                <div>
                  <strong class="${d.lang === 'bn' ? 'bn-text' : ''}">${escapeHtml(d.title)}</strong>
                  <div class="studio-row-meta">${escapeHtml(d.category)} • ${d.lang === 'bn' ? 'বাংলা' : 'English'}</div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" data-action="edit-article" data-id="${escapeHtml(d.id)}">Continue</button>
              </div>
            `
                )
                .join('')
            : '<p class="studio-empty-note">No drafts in progress. Start writing something new!</p>'
        }
      </div>

      <div class="studio-panel">
        <div class="studio-panel-head">
          <h2>Recent Messages</h2>
          <button type="button" class="btn-link" data-action="studio-tab" data-tab="inbox">Open Inbox →</button>
        </div>
        ${
          recentMessages.length > 0
            ? recentMessages
                .map(
                  (m) => `
              <div class="studio-list-row">
                <div>
                  <strong>${escapeHtml(m.subject)}</strong>
                  <div class="studio-row-meta">${escapeHtml(m.name)} • ${m.status === 'unread' ? 'Unread' : 'Read'}</div>
                </div>
                <button type="button" class="btn btn-outline btn-sm" data-action="studio-tab" data-tab="inbox">Open</button>
              </div>
            `
                )
                .join('')
            : '<p class="studio-empty-note">Your contact inbox is quiet right now.</p>'
        }
      </div>
    </div>
  `;
}

function renderArticleEditorTab(ed) {
  const mode = ed.previewMode || 'split';
  const words = countWords(ed.content);
  const readTime = calculateReadingTime(ed.content, ed.lang);
  const previewCover =
    ed.coverPreset === 'custom' && sanitizeUrl(ed.coverUrl)
      ? sanitizeUrl(ed.coverUrl)
      : buildSvgCoverDataUrl({
          title: ed.coverTitle || ed.title || 'Your Article Title',
          subtitle: ed.coverSubtitle || ed.category || 'Category',
          preset: ed.coverPreset === 'custom' ? 'navy' : ed.coverPreset,
        });
  const rendered = renderMarkdown(ed.content || '');

  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">${ed.isNew ? 'New Article • নতুন লেখা' : 'Editing Article • লেখা সম্পাদনা'}</div>
        <h1>${ed.isNew ? 'Write a New Article' : 'Edit Article'}</h1>
      </div>
      <div class="studio-header-actions">
        <span class="editor-metric" id="editor-word-count">${words} words • ${escapeHtml(readTime)}</span>
        <button type="button" class="btn btn-outline" data-action="save-article" data-status="draft">
          <i data-lucide="save"></i> Save Draft
        </button>
        <button type="button" class="btn btn-primary" data-action="save-article" data-status="published">
          <i data-lucide="send"></i> ${ed.status === 'published' && !ed.isNew ? 'Update Published' : 'Publish'}
        </button>
      </div>
    </div>

    <form id="article-editor-form" class="editor-shell">
      <div class="editor-meta-card">
        <div class="editor-row-2">
          <div class="form-group">
            <label class="form-label" for="ed-title">Title (English / বাংলা) *</label>
            <input class="form-control editor-title-input ${ed.lang === 'bn' ? 'bn-text' : ''}" id="ed-title" type="text" maxlength="220" required value="${escapeHtml(ed.title)}" placeholder="Write a compelling headline..." />
          </div>
          <div class="form-group">
            <label class="form-label" for="ed-slug">URL Slug (auto-generated)</label>
            <input class="form-control" id="ed-slug" type="text" maxlength="128" value="${escapeHtml(ed.slug)}" placeholder="my-article-slug" ${ed.isNew ? '' : 'readonly'} />
          </div>
        </div>

        <div class="editor-row-4">
          <div class="form-group">
            <label class="form-label" for="ed-category">Category</label>
            <select class="form-control" id="ed-category">
              ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${ed.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ed-lang">Language</label>
            <select class="form-control" id="ed-lang">
              <option value="en" ${ed.lang === 'en' ? 'selected' : ''}>English</option>
              <option value="bn" ${ed.lang === 'bn' ? 'selected' : ''}>বাংলা (Bengali)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ed-date">Publish Date</label>
            <input class="form-control" id="ed-date" type="date" value="${escapeHtml(ed.publishDate)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ed-tags">Tags (comma separated)</label>
            <input class="form-control" id="ed-tags" type="text" value="${escapeHtml(ed.tags)}" placeholder="AI, Education, Notes" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="ed-excerpt">Short Summary / Excerpt</label>
          <textarea class="form-control ${ed.lang === 'bn' ? 'bn-text' : ''}" id="ed-excerpt" rows="2" maxlength="600" placeholder="A concise 1-2 sentence summary shown on article cards...">${escapeHtml(ed.excerpt)}</textarea>
        </div>

        <div class="editor-options-bar">
          <label class="checkbox-label">
            <input type="checkbox" id="ed-featured" ${ed.featured ? 'checked' : ''} />
            <span>Feature this article on the Home page</span>
          </label>
          <div class="editor-mode-switch" role="tablist" aria-label="Editor View Mode">
            <button type="button" class="mode-btn ${mode === 'write' ? 'active' : ''}" data-action="editor-mode" data-mode="write">Write</button>
            <button type="button" class="mode-btn ${mode === 'split' ? 'active' : ''}" data-action="editor-mode" data-mode="split">Split</button>
            <button type="button" class="mode-btn ${mode === 'preview' ? 'active' : ''}" data-action="editor-mode" data-mode="preview">Preview</button>
          </div>
        </div>
      </div>

      <!-- Markdown Writing Workspace -->
      <div class="editor-workspace mode-${mode}">
        <div class="editor-pane-write">
          <div class="editor-toolbar" role="toolbar" aria-label="Formatting Tools">
            <button type="button" class="tool-btn" data-md="h2" title="Heading 2">H2</button>
            <button type="button" class="tool-btn" data-md="h3" title="Heading 3">H3</button>
            <button type="button" class="tool-btn" data-md="bold" title="Bold"><strong>B</strong></button>
            <button type="button" class="tool-btn" data-md="italic" title="Italic"><em>I</em></button>
            <button type="button" class="tool-btn" data-md="quote" title="Blockquote"><i data-lucide="quote"></i></button>
            <button type="button" class="tool-btn" data-md="ul" title="Bullet List"><i data-lucide="list"></i></button>
            <button type="button" class="tool-btn" data-md="ol" title="Numbered List"><i data-lucide="list-ordered"></i></button>
            <button type="button" class="tool-btn" data-md="link" title="Insert Link"><i data-lucide="link"></i></button>
            <button type="button" class="tool-btn" data-md="code" title="Code Block"><i data-lucide="code"></i></button>
            <button type="button" class="tool-btn" data-md="hr" title="Divider"><i data-lucide="minus"></i></button>
          </div>
          <label for="ed-content" class="sr-only">Article Content in Markdown</label>
          <textarea
            id="ed-content"
            class="editor-textarea ${ed.lang === 'bn' ? 'bn-text' : ''}"
            placeholder="Start writing in English or বাংলা... Supports Markdown (## Headings, **bold**, > quotes, - lists, [links](https://...)). Press Ctrl/Cmd+S to save draft."
          >${escapeHtml(ed.content)}</textarea>
        </div>

        <div class="editor-pane-preview">
          <div class="editor-preview-label">Live Preview</div>
          <div id="ed-preview-body" class="article-content ${ed.lang === 'bn' ? 'bn-text' : ''}">
            ${rendered.html || '<p style="color:var(--text-light);">Your formatted article preview will appear here as you write.</p>'}
          </div>
        </div>
      </div>

      <!-- Cover Designer -->
      <div class="editor-meta-card">
        <h3 style="margin-bottom: 0.75rem; font-size: 1.05rem;">Cover Image Designer</h3>
        <div class="cover-designer-grid">
          <div>
            <div class="cover-preset-row">
              ${Object.entries(COVER_PRESETS)
                .map(
                  ([key, p]) => `
                <button
                  type="button"
                  class="cover-swatch ${ed.coverPreset === key ? 'active' : ''}"
                  data-action="cover-preset"
                  data-preset="${key}"
                  style="background:${p.bg}; border-bottom: 4px solid ${p.accent};"
                >${escapeHtml(p.label)}</button>
              `
                )
                .join('')}
              <button
                type="button"
                class="cover-swatch cover-swatch-custom ${ed.coverPreset === 'custom' ? 'active' : ''}"
                data-action="cover-preset"
                data-preset="custom"
              >Custom URL</button>
            </div>
            ${
              ed.coverPreset === 'custom'
                ? `
              <div class="form-group" style="margin-top:0.9rem;">
                <label class="form-label" for="ed-cover-url">Cover Image URL (https://...)</label>
                <input class="form-control" id="ed-cover-url" type="url" maxlength="2048" value="${escapeHtml(ed.coverUrl)}" placeholder="https://example.com/cover.jpg" />
              </div>
            `
                : `
              <div class="editor-row-2" style="margin-top:0.9rem;">
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="ed-cover-title">Cover Heading</label>
                  <input class="form-control" id="ed-cover-title" type="text" maxlength="120" value="${escapeHtml(ed.coverTitle)}" placeholder="Short headline on cover" />
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label class="form-label" for="ed-cover-subtitle">Cover Subtitle</label>
                  <input class="form-control" id="ed-cover-subtitle" type="text" maxlength="180" value="${escapeHtml(ed.coverSubtitle)}" placeholder="Short tagline on cover" />
                </div>
              </div>
            `
            }
          </div>
          <img id="ed-cover-preview" class="cover-designer-preview" src="${previewCover}" alt="Cover preview" />
        </div>
      </div>

      ${
        !ed.isNew
          ? `
        <div class="editor-danger-bar">
          <button type="button" class="btn btn-outline" data-action="view-article-from-editor" data-id="${escapeHtml(ed.id)}">
            <i data-lucide="eye"></i> View Article
          </button>
          <button type="button" class="btn btn-danger-outline" data-action="delete-article" data-id="${escapeHtml(ed.id)}">
            <i data-lucide="trash-2"></i> Delete Article
          </button>
        </div>
      `
          : ''
      }
    </form>
  `;
}

function renderArticlesListTab(articles, managerState) {
  const filter = managerState.articleFilter || 'all';
  const search = (managerState.articleSearch || '').toLowerCase();
  const list = articles
    .filter((a) => {
      if (filter === 'published' && a.status !== 'published') return false;
      if (filter === 'draft' && a.status !== 'draft') return false;
      if (filter === 'featured' && !a.featured) return false;
      if (search && !`${a.title} ${a.category}`.toLowerCase().includes(search)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.publishDate || 0) - new Date(a.publishDate || 0));

  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Content Library</div>
        <h1>All Articles (${articles.length})</h1>
      </div>
      <button type="button" class="btn btn-primary" data-action="new-article">
        <i data-lucide="plus"></i> Write New Article
      </button>
    </div>

    <div class="studio-filter-bar">
      <div class="topics-grid">
        ${['all', 'published', 'draft', 'featured']
          .map(
            (f) =>
              `<button type="button" class="topic-chip ${filter === f ? 'active' : ''}" data-action="studio-article-filter" data-filter="${f}">${f.charAt(0).toUpperCase() + f.slice(1)}</button>`
          )
          .join('')}
      </div>
      <input type="search" id="studio-article-search" class="search-input" style="max-width:260px;" placeholder="Filter by title..." value="${escapeHtml(managerState.articleSearch || '')}" aria-label="Filter articles" />
    </div>

    <div class="studio-panel">
      ${
        list.length > 0
          ? list
              .map(
                (a) => `
            <div class="studio-table-row">
              <div class="studio-table-main">
                <div class="article-meta" style="margin-bottom:0.25rem;">
                  <span class="status-tag status-${escapeHtml(a.status)}">${a.status === 'published' ? 'Published' : 'Draft'}</span>
                  <span class="article-category-badge">${escapeHtml(a.category)}</span>
                  <span>${a.lang === 'bn' ? 'বাংলা' : 'English'}</span>
                  <span>${escapeHtml(formatDate(a.publishDate))}</span>
                  ${a.featured ? '<span class="status-tag status-featured">Featured</span>' : ''}
                </div>
                <strong class="${a.lang === 'bn' ? 'bn-text' : ''}" style="font-size:1.05rem;">${escapeHtml(a.title)}</strong>
              </div>
              <div class="studio-row-actions">
                <button type="button" class="btn btn-outline btn-sm" data-action="edit-article" data-id="${escapeHtml(a.id)}">Edit</button>
                <button type="button" class="btn btn-outline btn-sm" data-action="toggle-publish" data-id="${escapeHtml(a.id)}">${a.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                <button type="button" class="btn btn-outline btn-sm" data-action="open-article" data-id="${escapeHtml(a.id)}">View</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-article" data-id="${escapeHtml(a.id)}" aria-label="Delete ${escapeHtml(a.title)}">
                  <i data-lucide="trash-2"></i>
                </button>
              </div>
            </div>
          `
              )
              .join('')
          : '<p class="studio-empty-note">No articles match this filter yet.</p>'
      }
    </div>
  `;
}

function renderNotesTab(notes, noteEd) {
  const sorted = [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));

  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Private Journal • একান্ত নোটবুক</div>
        <h1>Private Notes &amp; Ideas</h1>
        <p class="studio-subtitle">Only visible to you. Capture reading notes or essay ideas and convert any note directly into an article draft.</p>
      </div>
      <button type="button" class="btn btn-primary" data-action="new-note">
        <i data-lucide="plus"></i> New Note
      </button>
    </div>

    <div class="notes-layout">
      <div class="studio-panel notes-list-panel">
        <h2 style="font-size:1rem; margin-bottom:0.75rem;">Saved Notes (${notes.length})</h2>
        ${
          sorted.length > 0
            ? sorted
                .map(
                  (n) => `
              <button type="button" class="note-list-item ${noteEd.id === n.id ? 'active' : ''}" data-action="select-note" data-id="${escapeHtml(n.id)}">
                <div class="note-item-top">
                  <strong>${n.pinned ? '📌 ' : ''}${escapeHtml(n.title)}</strong>
                </div>
                <span class="studio-row-meta">${escapeHtml(n.category || 'Idea')}</span>
              </button>
            `
                )
                .join('')
            : '<p class="studio-empty-note">No private notes yet. Write your first idea →</p>'
        }
      </div>

      <form id="note-editor-form" class="studio-panel">
        <div class="editor-row-2">
          <div class="form-group">
            <label class="form-label" for="note-title">Note Title *</label>
            <input class="form-control" id="note-title" type="text" maxlength="180" required value="${escapeHtml(noteEd.title)}" placeholder="Essay idea, book reflection, quote..." />
          </div>
          <div class="form-group">
            <label class="form-label" for="note-category">Category</label>
            <input class="form-control" id="note-category" type="text" maxlength="80" value="${escapeHtml(noteEd.category || 'Idea')}" placeholder="Idea, Reading Note, Outline" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="note-content">Note Content (English / বাংলা)</label>
          <textarea class="form-control" id="note-content" rows="10" maxlength="40000" placeholder="Jot down thoughts freely...">${escapeHtml(noteEd.content)}</textarea>
        </div>
        <div class="editor-options-bar">
          <label class="checkbox-label">
            <input type="checkbox" id="note-pinned" ${noteEd.pinned ? 'checked' : ''} />
            <span>Pin to top</span>
          </label>
          <div class="studio-row-actions">
            ${
              noteEd.id
                ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-note" data-id="${escapeHtml(noteEd.id)}">Delete</button>`
                : ''
            }
            <button type="button" class="btn btn-outline btn-sm" data-action="convert-note-to-article">
              <i data-lucide="arrow-up-right"></i> Convert to Article Draft
            </button>
            <button type="submit" class="btn btn-primary btn-sm">
              <i data-lucide="save"></i> Save Note
            </button>
          </div>
        </div>
      </form>
    </div>
  `;
}

function renderProjectsManagerTab(projects, editing) {
  const ed = editing || { id: '', title: '', category: '', status: 'Active', description: '', linkText: 'Learn More', targetUrl: '', sortOrder: projects.length + 1 };
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Portfolio Manager</div>
        <h1>Projects &amp; Initiatives</h1>
      </div>
    </div>

    <form id="project-form" class="studio-panel" style="margin-bottom:1.5rem;">
      <h2 style="margin-bottom:1rem; font-size:1.15rem;">${ed.id ? 'Edit Project' : 'Add New Project'}</h2>
      <div class="editor-row-3">
        <div class="form-group">
          <label class="form-label" for="proj-title">Title *</label>
          <input class="form-control" id="proj-title" type="text" maxlength="160" required value="${escapeHtml(ed.title)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="proj-category">Category *</label>
          <input class="form-control" id="proj-category" type="text" maxlength="80" required value="${escapeHtml(ed.category)}" placeholder="Digital Garden, Open Source..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="proj-status">Status</label>
          <select class="form-control" id="proj-status">
            ${['Active', 'Ongoing', 'Completed', 'Idea'].map((s) => `<option value="${s}" ${ed.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="proj-desc">Description *</label>
        <textarea class="form-control" id="proj-desc" rows="3" maxlength="1200" required>${escapeHtml(ed.description)}</textarea>
      </div>
      <div class="editor-row-3">
        <div class="form-group">
          <label class="form-label" for="proj-link-text">Link Label</label>
          <input class="form-control" id="proj-link-text" type="text" maxlength="80" value="${escapeHtml(ed.linkText || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="proj-url">Target URL (https:// or /#page)</label>
          <input class="form-control" id="proj-url" type="text" maxlength="1024" value="${escapeHtml(ed.targetUrl || '')}" placeholder="/#blog or https://..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="proj-order">Sort Order</label>
          <input class="form-control" id="proj-order" type="number" min="0" max="10000" value="${Number(ed.sortOrder ?? 1)}" />
        </div>
      </div>
      <div class="studio-row-actions">
        ${ed.id ? `<button type="button" class="btn btn-outline btn-sm" data-action="cancel-edit-item" data-type="project">Cancel</button>` : ''}
        <button type="submit" class="btn btn-primary btn-sm">${ed.id ? 'Update Project' : 'Add Project'}</button>
      </div>
    </form>

    <div class="studio-panel">
      ${projects
        .map(
          (p) => `
        <div class="studio-table-row">
          <div>
            <div class="article-meta" style="margin-bottom:0.2rem;">
              <span class="article-category-badge">${escapeHtml(p.category)}</span>
              <span class="status-tag status-published">${escapeHtml(p.status)}</span>
            </div>
            <strong>${escapeHtml(p.title)}</strong>
          </div>
          <div class="studio-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit-item" data-type="project" data-id="${escapeHtml(p.id)}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-item" data-type="project" data-id="${escapeHtml(p.id)}">Delete</button>
          </div>
        </div>
      `
        )
        .join('') || '<p class="studio-empty-note">No projects yet.</p>'}
    </div>
  `;
}

function renderResearchManagerTab(items, editing) {
  const ed = editing || { id: '', area: '', status: 'Ongoing Learning Note', description: '', relatedCategory: 'Research', sortOrder: items.length + 1 };
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Inquiry Journal</div>
        <h1>Research &amp; Learning Tracks</h1>
      </div>
    </div>

    <form id="research-form" class="studio-panel" style="margin-bottom:1.5rem;">
      <h2 style="margin-bottom:1rem; font-size:1.15rem;">${ed.id ? 'Edit Research Track' : 'Add Research Track'}</h2>
      <div class="editor-row-3">
        <div class="form-group">
          <label class="form-label" for="res-area">Research Area *</label>
          <input class="form-control" id="res-area" type="text" maxlength="180" required value="${escapeHtml(ed.area)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="res-status">Status Label *</label>
          <input class="form-control" id="res-status" type="text" maxlength="80" required value="${escapeHtml(ed.status)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="res-order">Sort Order</label>
          <input class="form-control" id="res-order" type="number" min="0" max="10000" value="${Number(ed.sortOrder ?? 1)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="res-cat">Related Blog Category</label>
        <select class="form-control" id="res-cat">
          ${CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${ed.relatedCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="res-desc">Description *</label>
        <textarea class="form-control" id="res-desc" rows="3" maxlength="1500" required>${escapeHtml(ed.description)}</textarea>
      </div>
      <div class="studio-row-actions">
        ${ed.id ? `<button type="button" class="btn btn-outline btn-sm" data-action="cancel-edit-item" data-type="research">Cancel</button>` : ''}
        <button type="submit" class="btn btn-primary btn-sm">${ed.id ? 'Update Track' : 'Add Track'}</button>
      </div>
    </form>

    <div class="studio-panel">
      ${items
        .map(
          (r) => `
        <div class="studio-table-row">
          <div>
            <div class="article-meta" style="margin-bottom:0.2rem;"><span class="article-category-badge">${escapeHtml(r.status)}</span></div>
            <strong>${escapeHtml(r.area)}</strong>
          </div>
          <div class="studio-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit-item" data-type="research" data-id="${escapeHtml(r.id)}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-item" data-type="research" data-id="${escapeHtml(r.id)}">Delete</button>
          </div>
        </div>
      `
        )
        .join('') || '<p class="studio-empty-note">No research tracks yet.</p>'}
    </div>
  `;
}

function renderResourcesManagerTab(items, editing) {
  const ed = editing || { id: '', title: '', type: '', description: '', url: '', sortOrder: items.length + 1 };
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Curated Shelf</div>
        <h1>Resources Library</h1>
      </div>
    </div>

    <form id="resource-form" class="studio-panel" style="margin-bottom:1.5rem;">
      <h2 style="margin-bottom:1rem; font-size:1.15rem;">${ed.id ? 'Edit Resource' : 'Add New Resource'}</h2>
      <div class="editor-row-3">
        <div class="form-group">
          <label class="form-label" for="rsrc-title">Title *</label>
          <input class="form-control" id="rsrc-title" type="text" maxlength="160" required value="${escapeHtml(ed.title)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="rsrc-type">Type *</label>
          <input class="form-control" id="rsrc-type" type="text" maxlength="80" required value="${escapeHtml(ed.type)}" placeholder="Course, Tool, Book..." />
        </div>
        <div class="form-group">
          <label class="form-label" for="rsrc-order">Sort Order</label>
          <input class="form-control" id="rsrc-order" type="number" min="0" max="10000" value="${Number(ed.sortOrder ?? 1)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="rsrc-url">URL (https://...) *</label>
        <input class="form-control" id="rsrc-url" type="url" maxlength="1024" required value="${escapeHtml(ed.url)}" placeholder="https://..." />
      </div>
      <div class="form-group">
        <label class="form-label" for="rsrc-desc">Description *</label>
        <textarea class="form-control" id="rsrc-desc" rows="2" maxlength="1000" required>${escapeHtml(ed.description)}</textarea>
      </div>
      <div class="studio-row-actions">
        ${ed.id ? `<button type="button" class="btn btn-outline btn-sm" data-action="cancel-edit-item" data-type="resource">Cancel</button>` : ''}
        <button type="submit" class="btn btn-primary btn-sm">${ed.id ? 'Update Resource' : 'Add Resource'}</button>
      </div>
    </form>

    <div class="studio-panel">
      ${items
        .map(
          (r) => `
        <div class="studio-table-row">
          <div>
            <div class="article-meta" style="margin-bottom:0.2rem;"><span class="article-category-badge">${escapeHtml(r.type)}</span></div>
            <strong>${escapeHtml(r.title)}</strong>
          </div>
          <div class="studio-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit-item" data-type="resource" data-id="${escapeHtml(r.id)}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-item" data-type="resource" data-id="${escapeHtml(r.id)}">Delete</button>
          </div>
        </div>
      `
        )
        .join('') || '<p class="studio-empty-note">No resources yet.</p>'}
    </div>
  `;
}

function renderDiscussionsManagerTab(items, editing) {
  const ed = editing || { id: '', topic: '', question: '', bnQuestion: '', sortOrder: items.length + 1 };
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Community Dialogue</div>
        <h1>Discussion Prompts</h1>
      </div>
    </div>

    <form id="discussion-form" class="studio-panel" style="margin-bottom:1.5rem;">
      <h2 style="margin-bottom:1rem; font-size:1.15rem;">${ed.id ? 'Edit Discussion Prompt' : 'Add Discussion Prompt'}</h2>
      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="disc-topic">Topic *</label>
          <input class="form-control" id="disc-topic" type="text" maxlength="100" required value="${escapeHtml(ed.topic)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="disc-order">Sort Order</label>
          <input class="form-control" id="disc-order" type="number" min="0" max="10000" value="${Number(ed.sortOrder ?? 1)}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="disc-q">Question (English) *</label>
        <textarea class="form-control" id="disc-q" rows="2" maxlength="600" required>${escapeHtml(ed.question)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label" for="disc-bn">Question (বাংলা — Optional)</label>
        <textarea class="form-control bn-text" id="disc-bn" rows="2" maxlength="600">${escapeHtml(ed.bnQuestion || '')}</textarea>
      </div>
      <div class="studio-row-actions">
        ${ed.id ? `<button type="button" class="btn btn-outline btn-sm" data-action="cancel-edit-item" data-type="discussion">Cancel</button>` : ''}
        <button type="submit" class="btn btn-primary btn-sm">${ed.id ? 'Update Prompt' : 'Add Prompt'}</button>
      </div>
    </form>

    <div class="studio-panel">
      ${items
        .map(
          (d) => `
        <div class="studio-table-row">
          <div>
            <div class="article-meta" style="margin-bottom:0.2rem;"><span class="article-category-badge">${escapeHtml(d.topic)}</span></div>
            <strong>${escapeHtml(d.question)}</strong>
          </div>
          <div class="studio-row-actions">
            <button type="button" class="btn btn-outline btn-sm" data-action="edit-item" data-type="discussion" data-id="${escapeHtml(d.id)}">Edit</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-item" data-type="discussion" data-id="${escapeHtml(d.id)}">Delete</button>
          </div>
        </div>
      `
        )
        .join('') || '<p class="studio-empty-note">No discussion prompts yet.</p>'}
    </div>
  `;
}

function renderInboxTab(messages, filter) {
  const list = messages.filter((m) => (filter === 'unread' ? m.status === 'unread' : true));
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Contact Submissions</div>
        <h1>Inbox (${messages.length})</h1>
      </div>
      <div class="topics-grid">
        <button type="button" class="topic-chip ${filter === 'all' ? 'active' : ''}" data-action="inbox-filter" data-filter="all">All</button>
        <button type="button" class="topic-chip ${filter === 'unread' ? 'active' : ''}" data-action="inbox-filter" data-filter="unread">Unread</button>
      </div>
    </div>

    <div class="studio-panel">
      ${
        list.length > 0
          ? list
              .map(
                (m) => `
            <div class="inbox-card ${m.status === 'unread' ? 'unread' : ''}">
              <div class="inbox-card-head">
                <div>
                  <span class="status-tag ${m.status === 'unread' ? 'status-featured' : 'status-draft'}">${m.status === 'unread' ? 'Unread' : 'Read'}</span>
                  <strong style="margin-left:0.5rem;">${escapeHtml(m.subject)}</strong>
                </div>
                <span class="studio-row-meta">${escapeHtml(formatDate(m.createdAt))}</span>
              </div>
              <div class="studio-row-meta" style="margin:0.35rem 0 0.7rem;">From: <strong>${escapeHtml(m.name)}</strong> (${escapeHtml(m.email)})</div>
              <p style="white-space:pre-wrap; margin-bottom:0.85rem;">${escapeHtml(m.message)}</p>
              <div class="studio-row-actions">
                <a class="btn btn-outline btn-sm" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: ' + m.subject)}">Reply by Email</a>
                <button type="button" class="btn btn-outline btn-sm" data-action="toggle-message-read" data-id="${escapeHtml(m.id)}">
                  ${m.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-message" data-id="${escapeHtml(m.id)}">Delete</button>
              </div>
            </div>
          `
              )
              .join('')
          : '<p class="studio-empty-note">No messages in this view yet.</p>'
      }
    </div>
  `;
}

function renderSettingsTab(s) {
  return `
    <div class="studio-header">
      <div>
        <div class="section-eyebrow">Brand &amp; Identity</div>
        <h1>Profile &amp; Site Settings</h1>
      </div>
      <button type="button" class="btn btn-outline" data-action="export-backup">
        <i data-lucide="download"></i> Export Full Backup (JSON)
      </button>
    </div>

    <form id="settings-form" class="studio-panel">
      <h2 style="margin-bottom:1rem; font-size:1.15rem;">Hero &amp; Identity</h2>
      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="set-owner">Display Name *</label>
          <input class="form-control" id="set-owner" type="text" maxlength="120" required value="${escapeHtml(s.ownerName)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-owner-bn">Bengali Name</label>
          <input class="form-control bn-text" id="set-owner-bn" type="text" maxlength="160" value="${escapeHtml(s.ownerNameBn || '')}" />
        </div>
      </div>

      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="set-headline">Hero Headline *</label>
          <input class="form-control" id="set-headline" type="text" maxlength="160" required value="${escapeHtml(s.headline)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-badge">Hero Badge</label>
          <input class="form-control" id="set-badge" type="text" maxlength="120" value="${escapeHtml(s.heroBadge || '')}" />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="set-intro">Hero Introduction</label>
        <textarea class="form-control" id="set-intro" rows="3" maxlength="1200">${escapeHtml(s.heroIntro || '')}</textarea>
      </div>

      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="set-role">Profile Card Role</label>
          <input class="form-control" id="set-role" type="text" maxlength="160" value="${escapeHtml(s.heroRole || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-avatar">Profile Photo URL (Optional)</label>
          <input class="form-control" id="set-avatar" type="url" maxlength="2048" value="${escapeHtml(s.avatarUrl || '')}" placeholder="https://..." />
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="set-quote">Profile Card Quote</label>
        <textarea class="form-control" id="set-quote" rows="2" maxlength="500">${escapeHtml(s.heroQuote || '')}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label" for="set-note-bn">Bengali Hero Note</label>
        <textarea class="form-control bn-text" id="set-note-bn" rows="2" maxlength="600">${escapeHtml(s.heroNoteBn || '')}</textarea>
      </div>

      <h2 style="margin:1.75rem 0 1rem; font-size:1.15rem;">About Page Content (Markdown)</h2>
      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="set-about-title">About Title</label>
          <input class="form-control" id="set-about-title" type="text" maxlength="160" value="${escapeHtml(s.aboutTitle || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-about-bn">About Bengali Subtitle</label>
          <input class="form-control bn-text" id="set-about-bn" type="text" maxlength="240" value="${escapeHtml(s.aboutSubtitleBn || '')}" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label" for="set-about-body">About Page Body (Markdown supported)</label>
        <textarea class="form-control" id="set-about-body" rows="8" maxlength="15000">${escapeHtml(s.aboutBody || '')}</textarea>
      </div>

      <h2 style="margin:1.75rem 0 1rem; font-size:1.15rem;">Contact &amp; Social Links</h2>
      <div class="editor-row-2">
        <div class="form-group">
          <label class="form-label" for="set-email">Public Contact Email</label>
          <input class="form-control" id="set-email" type="email" maxlength="254" value="${escapeHtml(s.contactEmail || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-fb">Facebook URL</label>
          <input class="form-control" id="set-fb" type="url" maxlength="500" value="${escapeHtml(s.socialFacebook || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-li">LinkedIn URL</label>
          <input class="form-control" id="set-li" type="url" maxlength="500" value="${escapeHtml(s.socialLinkedin || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-gh">GitHub URL</label>
          <input class="form-control" id="set-gh" type="url" maxlength="500" value="${escapeHtml(s.socialGithub || '')}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="set-x">X / Twitter URL</label>
          <input class="form-control" id="set-x" type="url" maxlength="500" value="${escapeHtml(s.socialX || '')}" />
        </div>
      </div>

      <div style="margin-top:1.25rem; display:flex; justify-content:flex-end;">
        <button type="submit" class="btn btn-primary">
          <i data-lucide="save"></i> Save Site Settings
        </button>
      </div>
    </form>
  `;
}
