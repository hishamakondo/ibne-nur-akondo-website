import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sanitizeUrl,
  slugify,
  countWords,
  calculateReadingTime,
  parseTagsInput,
  renderMarkdown,
  buildSvgCoverDataUrl,
  validateArticlePayload,
  validateContactPayload,
  filterAndSortArticles,
  insertMarkdownSnippet,
} from './content-utils.js';

test('sanitizeUrl allows safe http/https/relative URLs and blocks dangerous schemes', () => {
  assert.equal(sanitizeUrl('https://example.com/post'), 'https://example.com/post');
  assert.equal(sanitizeUrl('http://example.com'), 'http://example.com');
  assert.equal(sanitizeUrl('/blog/post'), '/blog/post');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('//evil.example/hack'), '');
  assert.equal(sanitizeUrl(''), '');
});

test('slugify handles English and Bengali titles safely', () => {
  assert.equal(slugify('AI & Human Inquiry!'), 'ai-human-inquiry');
  const bnSlug = slugify('শিক্ষা ও স্বশিক্ষার আনন্দ');
  assert.match(bnSlug, /^[a-zA-Z0-9_-]{3,128}$/);
  assert.equal(bnSlug, slugify('শিক্ষা ও স্বশিক্ষার আনন্দ'));
});

test('countWords and calculateReadingTime support English and Bengali', () => {
  assert.equal(countWords('One two three four five'), 5);
  assert.equal(calculateReadingTime('hello world', 'en'), '1 min read');
  assert.equal(calculateReadingTime('আমি বাংলায় গান গাই', 'bn'), '১ মিনিটে পড়া');
});

test('parseTagsInput trims, deduplicates, strips #, and caps at 10', () => {
  const tags = parseTagsInput('#AI, ai, Education, a, b, c, d, e, f, g, h, i, j');
  assert.equal(tags.length, 10);
  assert.equal(tags[0], 'AI');
  assert.equal(tags[1], 'Education');
});

test('renderMarkdown escapes raw HTML/XSS and extracts H2/H3 TOC items', () => {
  const md = [
    'Intro <script>alert(1)</script>',
    '## First Heading',
    'A **bold** and *italic* note with [safe](https://example.com) and [bad](javascript:alert(1)).',
    '### Nested Topic',
    '> A quote',
    '- Bullet one',
    '- Bullet two',
  ].join('\n\n');
  const { html, tocItems } = renderMarkdown(md);
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('&lt;script&gt;'), true);
  assert.equal(html.includes('javascript:'), false);
  assert.equal(html.includes('href="https://example.com"'), true);
  assert.equal(html.includes('<strong>bold</strong>'), true);
  assert.equal(html.includes('<em>italic</em>'), true);
  assert.equal(html.includes('<blockquote>A quote</blockquote>'), true);
  assert.equal(tocItems.length, 2);
  assert.deepEqual(tocItems[0], { id: 'section-1', text: 'First Heading', level: 'h2' });
  assert.deepEqual(tocItems[1], { id: 'section-2', text: 'Nested Topic', level: 'h3' });
});

test('buildSvgCoverDataUrl escapes XML safely', () => {
  const url = buildSvgCoverDataUrl({ title: 'A <B> & "C"', preset: 'teal' });
  assert.equal(url.startsWith('data:image/svg+xml;charset=utf-8,'), true);
  const decoded = decodeURIComponent(url.split(',')[1]);
  assert.equal(decoded.includes('<B>'), false);
  assert.equal(decoded.includes('&lt;B&gt;'), true);
});

test('validateArticlePayload enforces schema requirements and generates fallback excerpt', () => {
  const invalid = validateArticlePayload({ title: '', content: '' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.length >= 2);

  const valid = validateArticlePayload({
    title: 'My First Essay',
    category: 'Education',
    lang: 'en',
    status: 'published',
    tags: 'Education, Writing',
    content: 'This is a thoughtful essay about learning habits.',
    coverPreset: 'navy',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.slug, 'my-first-essay');
  assert.deepEqual(valid.data.tags, ['Education', 'Writing']);
  assert.ok(valid.data.excerpt.includes('thoughtful essay'));

  const badCover = validateArticlePayload({
    title: 'Test',
    category: 'Education',
    content: 'Body',
    coverPreset: 'custom',
    coverUrl: 'javascript:alert(1)',
  });
  assert.equal(badCover.valid, false);
});

test('validateContactPayload rejects malformed email and empty fields', () => {
  const bad = validateContactPayload({ name: '', email: 'nope', subject: '', message: '' });
  assert.equal(bad.valid, false);
  const ok = validateContactPayload({
    name: 'Reader',
    email: 'reader@example.com',
    subject: 'Question',
    message: 'Great writing!',
  });
  assert.equal(ok.valid, true);
});

test('filterAndSortArticles filters by status, category, lang, query and sorts', () => {
  const items = [
    { id: '1', title: 'AI Learning', category: 'Artificial Intelligence', lang: 'en', status: 'published', publishDate: '2026-10-10', excerpt: '', content: 'AI', tags: ['AI'] },
    { id: '2', title: 'শিক্ষা ও কৌতূহল', category: 'Education', lang: 'bn', status: 'published', publishDate: '2026-10-08', excerpt: '', content: 'শিক্ষা', tags: ['শিক্ষা'] },
    { id: '3', title: 'Draft Note', category: 'Education', lang: 'en', status: 'draft', publishDate: '2026-10-12', excerpt: '', content: 'secret', tags: [] },
  ];
  assert.equal(filterAndSortArticles(items, { status: 'published' }).length, 2);
  assert.equal(filterAndSortArticles(items, { status: 'published', lang: 'bn' })[0].id, '2');
  assert.equal(filterAndSortArticles(items, { status: 'published', query: 'ai' })[0].id, '1');
  assert.equal(filterAndSortArticles(items, { status: 'draft' })[0].id, '3');
  assert.equal(filterAndSortArticles(items, { status: 'published', sort: 'oldest' })[0].id, '2');
});

test('insertMarkdownSnippet wraps selected text properly', () => {
  const res = insertMarkdownSnippet('Hello world', 6, 11, 'bold');
  assert.equal(res.value, 'Hello **world**');
  const h2 = insertMarkdownSnippet('Intro', 5, 5, 'h2');
  assert.ok(h2.value.includes('## Section Heading'));
});
