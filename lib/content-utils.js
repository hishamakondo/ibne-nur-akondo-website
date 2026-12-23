/**
 * Pure, framework-free content utilities for Ibne Nur Akondo's Personal Publishing Platform.
 * Shared identically by the browser app and Node unit tests.
 */

export const COVER_PRESETS = {
  navy: { label: 'Deep Navy', bg: '#14243A', accent: '#367C80', shape: '#367C80', text: '#F8F7F3', sub: '#E8E9EC' },
  slate: { label: 'Editorial Slate', bg: '#1E3554', accent: '#4FA3A8', shape: '#367C80', text: '#F8F7F3', sub: '#DCE6EC' },
  teal: { label: 'Calm Teal', bg: '#296165', accent: '#F8F7F3', shape: '#4FA3A8', text: '#F8F7F3', sub: '#E4F0F0' },
  terracotta: { label: 'Warm Terracotta', bg: '#14243A', accent: '#C87D55', shape: '#C87D55', text: '#F8F7F3', sub: '#EAE6E1' },
  forest: { label: 'Ink Charcoal', bg: '#222831', accent: '#367C80', shape: '#4FA3A8', text: '#F8F7F3', sub: '#D8DDE3' },
};

export const CATEGORIES = [
  'Education',
  'Research',
  'Artificial Intelligence',
  'Technology',
  'Psychology',
  'History and Society',
  'Leadership',
  'Youth Development',
  'Personal Reflections',
  'Ideas and Essays',
];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeXml(str) {
  return escapeHtml(str);
}

/**
 * Validates URLs strictly: allows https:, http:, single-leading-slash relative paths, or empty string.
 * Rejects javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function sanitizeUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '';
  if (trimmed === '/') return '/';
  if (/^\/[^/]/.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return trimmed;
      }
    } catch {
      return '';
    }
  }
  return '';
}

/**
 * Creates a Firestore-safe document ID / slug matching ^[a-zA-Z0-9_-]+$ (max 128 chars).
 * Handles Bengali / Unicode titles by generating a clean deterministic prefix with short hash.
 */
export function slugify(text, fallbackPrefix = 'post') {
  const raw = String(text ?? '').trim();
  const ascii = raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);

  if (ascii.length >= 3) {
    return ascii;
  }

  // Deterministic lightweight hash for Bengali / non-ASCII titles
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36).slice(0, 7) || 'item';
  const base = ascii ? `${ascii}-${suffix}` : `${fallbackPrefix}-${suffix}`;
  return base.slice(0, 120);
}

export function countWords(text) {
  const stripped = String(text ?? '')
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```/g, ' '))
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#>*_`~[\]()-]/g, ' ')
    .trim();
  if (!stripped) return 0;
  return stripped.split(/\s+/).filter(Boolean).length;
}

export function calculateReadingTime(text, lang = 'en') {
  const words = countWords(text);
  const minutes = Math.max(1, Math.ceil(words / 180));
  if (lang === 'bn') {
    const bnDigits = String(minutes).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
    return `${bnDigits} মিনিটে পড়া`;
  }
  return `${minutes} min read`;
}

export function formatDate(dateStr, lang = 'en') {
  if (!dateStr) return '';
  try {
    const d = typeof dateStr === 'object' && typeof dateStr.toDate === 'function'
      ? dateStr.toDate()
      : new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return String(dateStr);
  }
}

export function parseTagsInput(raw) {
  const parts = Array.isArray(raw)
    ? raw
    : String(raw ?? '').split(',');
  const seen = new Set();
  const result = [];
  for (const part of parts) {
    const clean = String(part ?? '').trim().replace(/^#+/, '').slice(0, 48);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= 10) break;
  }
  return result;
}

/**
 * Generates a crisp inline SVG data URL for editorial article covers.
 * Uses strict XML escaping so titles/subtitles can never inject markup.
 */
export function buildSvgCoverDataUrl({ title = 'Editorial Essay', subtitle = '', preset = 'navy' } = {}) {
  const p = COVER_PRESETS[preset] || COVER_PRESETS.navy;
  const safeTitle = escapeXml(String(title).trim().slice(0, 56) || 'Editorial Essay');
  const safeSub = escapeXml(String(subtitle).trim().slice(0, 90));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="${p.bg}"/><circle cx="660" cy="100" r="185" fill="${p.shape}" opacity="0.22"/><circle cx="110" cy="400" r="140" fill="${p.shape}" opacity="0.14"/><rect x="60" y="84" width="110" height="6" rx="3" fill="${p.accent}"/><text x="60" y="218" fill="${p.text}" font-family="Georgia, 'Hind Siliguri', serif" font-size="34" font-weight="bold">${safeTitle}</text>${safeSub ? `<text x="60" y="268" fill="${p.sub}" font-family="'Inter', 'Hind Siliguri', sans-serif" font-size="20" opacity="0.92">${safeSub}</text>` : ''}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function getArticleCoverSrc(article) {
  if (article && article.coverPreset === 'custom' && sanitizeUrl(article.coverUrl)) {
    return sanitizeUrl(article.coverUrl);
  }
  if (article && article.coverUrl && sanitizeUrl(article.coverUrl) && article.coverPreset === 'custom') {
    return sanitizeUrl(article.coverUrl);
  }
  return buildSvgCoverDataUrl({
    title: article?.coverTitle || article?.title || 'Editorial Essay',
    subtitle: article?.coverSubtitle || article?.category || '',
    preset: COVER_PRESETS[article?.coverPreset] ? article.coverPreset : 'navy',
  });
}

function renderInlineMarkdown(escapedLine) {
  // Handle inline code first by swapping tokens so formatting doesn't corrupt code
  const codeTokens = [];
  let text = escapedLine.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeTokens.push(`<code>${code}</code>`) - 1;
    return `\u0000CODE${idx}\u0000`;
  });

  // Links: [label](url) — strictly validated
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (full, label, rawUrl) => {
    // Unescape &amp; only for URL validation, then re-escape
    const candidate = rawUrl.replace(/&amp;/g, '&');
    const safe = sanitizeUrl(candidate);
    if (!safe) return label;
    const isExternal = /^https?:\/\//i.test(safe);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(safe)}"${attrs}>${label}</a>`;
  });

  // Bold (**text**) & italic (*text*)
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');

  // Restore inline code
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
  return text;
}

/**
 * XSS-safe Markdown renderer that also extracts Table of Contents entries (H2 & H3).
 * All raw HTML tags in input are escaped before conversion.
 */
export function renderMarkdown(markdownText) {
  const lines = String(markdownText ?? '').replace(/\r\n/g, '\n').split('\n');
  const htmlParts = [];
  const tocItems = [];
  let inCodeBlock = false;
  let codeBuffer = [];
  let listType = null; // 'ul' | 'ol' | null
  let blockquoteBuffer = [];
  let paragraphBuffer = [];
  let headingCount = 0;

  const flushParagraph = () => {
    if (paragraphBuffer.length === 0) return;
    const joined = paragraphBuffer.map((l) => renderInlineMarkdown(escapeHtml(l))).join('<br />');
    htmlParts.push(`<p>${joined}</p>`);
    paragraphBuffer = [];
  };

  const flushList = () => {
    if (!listType) return;
    htmlParts.push(`</${listType}>`);
    listType = null;
  };

  const flushBlockquote = () => {
    if (blockquoteBuffer.length === 0) return;
    const inner = blockquoteBuffer.map((l) => renderInlineMarkdown(escapeHtml(l))).join('<br />');
    htmlParts.push(`<blockquote>${inner}</blockquote>`);
    blockquoteBuffer = [];
  };

  for (const rawLine of lines) {
    if (/^```/.test(rawLine.trim())) {
      flushParagraph();
      flushList();
      flushBlockquote();
      if (inCodeBlock) {
        htmlParts.push(`<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
        codeBuffer = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(rawLine);
      continue;
    }

    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      flushBlockquote();
      continue;
    }

    if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      htmlParts.push('<hr />');
      continue;
    }

    const headingMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      flushBlockquote();
      const level = headingMatch[1].length;
      const rawTitle = headingMatch[2].trim();
      const safeTitle = renderInlineMarkdown(escapeHtml(rawTitle));
      headingCount += 1;
      const id = `section-${headingCount}`;
      if (level === 2 || level === 3) {
        tocItems.push({ id, text: rawTitle.replace(/\*\*/g, '').replace(/\*/g, ''), level: `h${level}` });
      }
      htmlParts.push(`<h${level} id="${id}">${safeTitle}</h${level}>`);
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      flushList();
      blockquoteBuffer.push(quoteMatch[1]);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      flushBlockquote();
      if (listType !== 'ul') {
        flushList();
        listType = 'ul';
        htmlParts.push('<ul>');
      }
      htmlParts.push(`<li>${renderInlineMarkdown(escapeHtml(ulMatch[1]))}</li>`);
      continue;
    }

    const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      flushBlockquote();
      if (listType !== 'ol') {
        flushList();
        listType = 'ol';
        htmlParts.push('<ol>');
      }
      htmlParts.push(`<li>${renderInlineMarkdown(escapeHtml(olMatch[1]))}</li>`);
      continue;
    }

    flushList();
    flushBlockquote();
    paragraphBuffer.push(trimmed);
  }

  if (inCodeBlock) {
    htmlParts.push(`<pre><code>${escapeHtml(codeBuffer.join('\n'))}</code></pre>`);
  }
  flushParagraph();
  flushList();
  flushBlockquote();

  return {
    html: htmlParts.join('\n'),
    tocItems,
  };
}

export function validateArticlePayload(input) {
  const errors = [];
  const title = String(input?.title ?? '').trim();
  const category = String(input?.category ?? '').trim();
  const lang = input?.lang === 'bn' ? 'bn' : 'en';
  const status = input?.status === 'published' ? 'published' : 'draft';
  const featured = Boolean(input?.featured);
  const tags = parseTagsInput(input?.tags);
  const excerpt = String(input?.excerpt ?? '').trim();
  const content = String(input?.content ?? '').trim();
  const coverPreset = Object.prototype.hasOwnProperty.call(COVER_PRESETS, input?.coverPreset) || input?.coverPreset === 'custom'
    ? input.coverPreset
    : 'navy';
  const coverUrl = coverPreset === 'custom' ? sanitizeUrl(input?.coverUrl) : '';
  const coverTitle = String(input?.coverTitle ?? '').trim().slice(0, 120);
  const coverSubtitle = String(input?.coverSubtitle ?? '').trim().slice(0, 180);
  const imageAlt = String(input?.imageAlt ?? title).trim().slice(0, 240);
  const publishDate = String(input?.publishDate ?? new Date().toISOString().slice(0, 10)).trim().slice(0, 32);
  const slug = slugify(input?.slug || title, 'article');

  if (!title) errors.push('Title is required.');
  if (title.length > 220) errors.push('Title must be 220 characters or fewer.');
  if (!category || category.length > 80) errors.push('Category is required (max 80 characters).');
  if (excerpt.length > 600) errors.push('Summary/excerpt must be 600 characters or fewer.');
  if (!content) errors.push('Article content is required.');
  if (content.length > 120000) errors.push('Article content exceeds the 120,000 character limit.');
  if (coverPreset === 'custom' && input?.coverUrl && !coverUrl) {
    errors.push('Cover image URL must start with https:// or http://.');
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(slug)) {
    errors.push('URL slug must contain only letters, numbers, hyphens, or underscores.');
  }

  return {
    valid: errors.length === 0,
    errors,
    data: {
      title,
      slug,
      category,
      lang,
      status,
      featured,
      tags,
      excerpt: excerpt || content.replace(/[#>*_`]/g, '').replace(/\s+/g, ' ').slice(0, 180),
      content,
      coverPreset,
      coverUrl,
      coverTitle,
      coverSubtitle,
      imageAlt,
      publishDate,
    },
  };
}

export function validateContactPayload(input) {
  const errors = [];
  const name = String(input?.name ?? '').trim();
  const email = String(input?.email ?? '').trim();
  const subject = String(input?.subject ?? '').trim();
  const message = String(input?.message ?? '').trim();

  if (!name || name.length > 120) errors.push('Please enter your name (max 120 characters).');
  if (!email || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    errors.push('Please enter a valid email address.');
  }
  if (!subject || subject.length > 180) errors.push('Please enter a subject (max 180 characters).');
  if (!message || message.length > 4000) errors.push('Please enter a message (max 4,000 characters).');

  return {
    valid: errors.length === 0,
    errors,
    data: { name, email, subject, message },
  };
}

export function filterAndSortArticles(
  articles,
  { category = 'All', lang = 'all', query = '', status = 'published', sort = 'newest' } = {}
) {
  const q = String(query ?? '').trim().toLowerCase();
  const filtered = (Array.isArray(articles) ? articles : []).filter((a) => {
    if (status && status !== 'all' && a.status !== status) return false;
    if (category && category !== 'All' && String(a.category).toLowerCase() !== category.toLowerCase()) return false;
    if (lang && lang !== 'all' && a.lang !== lang) return false;
    if (q) {
      const haystack = [
        a.title,
        a.excerpt,
        a.category,
        a.content,
        ...(Array.isArray(a.tags) ? a.tags : []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'oldest') {
    sorted.sort((a, b) => new Date(a.publishDate || 0) - new Date(b.publishDate || 0));
  } else if (sort === 'title') {
    sorted.sort((a, b) => String(a.title).localeCompare(String(b.title)));
  } else {
    sorted.sort((a, b) => new Date(b.publishDate || 0) - new Date(a.publishDate || 0));
  }
  return sorted;
}

export function insertMarkdownSnippet(textareaValue, start, end, snippetType) {
  const before = textareaValue.slice(0, start);
  const selected = textareaValue.slice(start, end);
  const after = textareaValue.slice(end);
  const lineStart = before.endsWith('\n') || before.length === 0 ? '' : '\n\n';
  let insert = '';

  switch (snippetType) {
    case 'h2':
      insert = `${lineStart}## ${selected || 'Section Heading'}\n\n`;
      break;
    case 'h3':
      insert = `${lineStart}### ${selected || 'Subheading'}\n\n`;
      break;
    case 'bold':
      insert = `**${selected || 'bold text'}**`;
      break;
    case 'italic':
      insert = `*${selected || 'italic text'}*`;
      break;
    case 'quote':
      insert = `${lineStart}> ${selected || 'Thoughtful quote or key reflection...'}\n\n`;
      break;
    case 'ul':
      insert = `${lineStart}- ${selected || 'List item'}\n- Another item\n\n`;
      break;
    case 'ol':
      insert = `${lineStart}1. ${selected || 'First point'}\n2. Second point\n\n`;
      break;
    case 'code':
      insert = `${lineStart}\`\`\`\n${selected || 'code or note block'}\n\`\`\`\n\n`;
      break;
    case 'link':
      insert = `[${selected || 'link text'}](https://example.com)`;
      break;
    case 'hr':
      insert = `${lineStart}---\n\n`;
      break;
    default:
      insert = selected;
  }

  return {
    value: before + insert + after,
    cursorPos: before.length + insert.length,
  };
}
