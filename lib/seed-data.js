/**
 * Editorial starter content for Ibne Nur Akondo's website.
 * Used as default public content before Firestore is seeded and for one-click import inside Creator Studio.
 */

export const DEFAULT_SITE_SETTINGS = {
  ownerName: 'Ibne Nur Akondo',
  ownerNameBn: 'ইবনে নূর আকন্দ',
  headline: 'Learning, Thinking, Writing & Building',
  heroBadge: 'Welcome to My Digital Home • স্বাগতম',
  heroIntro:
    'Hello, I am Ibne Nur Akondo (ইবনে নূর আকন্দ). This website is my personal digital home for sharing articles, learning notes, research interests, projects, curated resources, and thoughtful ideas in both English and Bengali.',
  heroRole: 'Student, Writer & Independent Learner',
  heroQuote:
    'Dedicated to continuous learning, thoughtful inquiry, accessible education, and building purposeful ideas through writing and technology.',
  heroNoteBn:
    'শিক্ষা, গবেষণা, কৃত্রিম বুদ্ধিমত্তা, প্রযুক্তি এবং সমাজ উন্নয়নের নানা বিষয়ে আমার নিয়মিত পাঠ ও ভাবনার সংকলন।',
  avatarUrl: '',
  contactEmail: 'hisham.eminent@gmail.com',
  socialFacebook: 'https://facebook.com/',
  socialLinkedin: 'https://linkedin.com/',
  socialGithub: 'https://github.com/',
  socialX: 'https://x.com/',
  aboutTitle: 'About Ibne Nur Akondo',
  aboutSubtitleBn: 'ইবনে নূর আকন্দ — শিক্ষার্থী, লেখক ও ব্লগার, গবেষণা ও প্রযুক্তি অনুসারী',
  aboutBody: `## Who I Am

I am **Ibne Nur Akondo**, a student, writer, blogger, and independent learner passionate about exploring ideas at the intersection of **education, research, technology, artificial intelligence, psychology, and social development**.

I created this website as my personal digital home—a calm, distraction-free space to document what I am learning, share essays in both English and Bengali, organize study notes, and build useful resources for fellow learners.

## Core Identity & Focus Areas

- **Student:** Committed to lifelong curiosity, disciplined reading, and synthesizing knowledge across subjects.
- **Writer and Blogger:** Writing essays, reflections, and structured guides in English and Bengali.
- **Research Enthusiast:** Practicing structured inquiry, literature exploration, and critical thinking.
- **Technology and AI Learner:** Exploring how artificial intelligence and modern digital tools can empower human learning ethically.
- **Education and Social Development Enthusiast:** Advocating for accessible knowledge, youth development, and constructive social progress.

## Why This Website Exists

Social media feeds are fleeting, making it difficult to build a structured body of thought over time. By maintaining this personal archive, I aim to think more clearly through writing, preserve my learning notes, and connect with readers who share similar intellectual curiosities.`,
};

export const STARTER_ARTICLES = [
  {
    id: 'ai-learning-companion-for-students',
    slug: 'ai-learning-companion-for-students',
    title: 'How Students Can Use Artificial Intelligence as a Thoughtful Learning Companion',
    category: 'Artificial Intelligence',
    tags: ['AI in Education', 'Self-Learning', 'Critical Thinking'],
    publishDate: '2026-10-10',
    featured: true,
    status: 'published',
    lang: 'en',
    coverPreset: 'navy',
    coverTitle: 'AI & Human Inquiry',
    coverSubtitle: 'Using technology to sharpen, not replace, thinking',
    coverUrl: '',
    imageAlt: 'Editorial illustration representing Artificial Intelligence and Human Inquiry',
    excerpt:
      'Artificial intelligence tools can summarize texts in seconds, yet true learning still demands curiosity, questioning, and synthesis. Here is a practical framework for using AI without outsourcing our thinking.',
    content: `Every generation of students encounters a new set of tools that reshapes how knowledge is accessed. Today, conversational AI systems can explain complex concepts, translate languages, and organize study notes within seconds. Yet speed of access is not the same as depth of understanding.

## The Difference Between Answers and Understanding

When we use AI merely to generate finished answers, we bypass the productive struggle that builds mental models. Real intellectual growth happens when we wrestle with a question, test our assumptions, and connect ideas across disciplines.

> "Technology is most valuable when it expands the quality of our questions rather than simply multiplying ready-made answers."

## Three Ways to Use AI as a Study Partner

### 1. Socratic Dialogue and Concept Testing

Instead of asking an AI tool to write a summary for you, try explaining a concept in your own words first and asking the tool to point out gaps, counterexamples, or unclear reasoning.

### 2. Cross-Disciplinary Exploration

Use AI to bridge subjects—such as connecting principles from psychology with educational reform, or examining how historical technological shifts influenced society.

### 3. Bilingual Learning in Bengali and English

For learners navigating global literature alongside local contexts, AI can help translate technical terminology into clear Bengali explanations while preserving the original English concepts for deeper reading.

## Looking Ahead

As learners and builders, our responsibility is to cultivate judgment, curiosity, and ethical awareness alongside technical literacy.`,
  },
  {
    id: 'shiksha-o-gaveshana-notun-projonmo',
    slug: 'shiksha-o-gaveshana-notun-projonmo',
    title: 'শিক্ষা, কৌতূহল ও স্বশিক্ষা: নতুন প্রজন্মের শেখার ধরণ কেমন হওয়া উচিত?',
    category: 'Education',
    tags: ['শিক্ষা', 'স্বশিক্ষা', 'Youth Development'],
    publishDate: '2026-10-08',
    featured: true,
    status: 'published',
    lang: 'bn',
    coverPreset: 'slate',
    coverTitle: 'শিক্ষা ও স্বশিক্ষার আনন্দ',
    coverSubtitle: 'মুখস্থবিদ্যার বাইরে প্রশ্ন করার অভ্যাস ও চিন্তাশীলতা',
    coverUrl: '',
    imageAlt: 'শিক্ষা ও স্বশিক্ষার আনন্দ বিষয়ক প্রচ্ছদ চিত্র',
    excerpt:
      'শুধু পরীক্ষার ফলাফল বা সনদের গণ্ডিতে সীমাবদ্ধ না থেকে কীভাবে কৌতূহল, পাঠাভ্যাস এবং গবেষণামনস্কতা আমাদের শেখার যাত্রাকে অর্থবহ করে তুলতে পারে—সেই বিষয়ে একটি ব্যক্তিগত ভাবনা।',
    content: `শিক্ষার মূল উদ্দেশ্য কেবল তথ্য মুখস্থ করা নয়; বরং চারপাশের জগতকে বোঝার দৃষ্টিভঙ্গি তৈরি করা। বর্তমান সময়ে তথ্যের কোনো অভাব নেই, কিন্তু তথ্যকে জ্ঞানে রূপান্তর করার জন্য প্রয়োজন মনোযোগ, বিশ্লেষণী ক্ষমতা এবং প্রশ্ন করার সাহস।

## কেন প্রশ্ন করার অভ্যাস জরুরি?

যেকোনো নতুন বিষয় শেখার শুরু হয় একটি সাধারণ প্রশ্ন থেকে—‘কেন এমন হয়?’ বা ‘এর পেছনের কারণ কী?’। আমরা যখন পাঠ্যবইয়ের বাইরেও নিজস্ব কৌতূহল থেকে পড়তে শুরু করি, তখন শেখাটা আর বোঝা মনে হয় না।

> "স্বশিক্ষা মানুষকে কেবল দক্ষ করে না, বরং একজন দায়িত্বশীল ও চিন্তাশীল নাগরিক হিসেবে গড়ে উঠতে সাহায্য করে।"

## নিয়মিত নোট নেওয়া এবং লেখার অভ্যাস

### ১. পঠিত বিষয়ের সারসংক্ষেপ নিজের ভাষায় লেখা

কোনো বই বা প্রবন্ধ পড়ার পর সেটি নিজের ভাষায় সংক্ষেপে লিখে রাখলে চিন্তা অনেক বেশি স্পষ্ট হয় এবং দীর্ঘদিন মনে থাকে।

### ২. প্রযুক্তির ইতিবাচক ব্যবহার

অনলাইন কোর্স, উন্মুক্ত গবেষণা প্রবন্ধ এবং ডিজিটাল লাইব্রেরি ব্যবহার করে যেকোনো শিক্ষার্থী নিজের আগ্রহের বিষয়ে গভীর জ্ঞান অর্জন করতে পারে।

## উপসংহার

শেখার এই যাত্রা আজীবনের। ছোট ছোট নোট, নিয়মিত পাঠ এবং মুক্ত আলোচনার মাধ্যমেই আমরা নিজেদের ও সমাজের ইতিবাচক পরিবর্তনে ভূমিকা রাখতে পারি।`,
  },
  {
    id: 'building-a-personal-research-habit',
    slug: 'building-a-personal-research-habit',
    title: 'The Art of Keeping a Research & Learning Journal',
    category: 'Research',
    tags: ['Research Methods', 'Note-Taking', 'Personal Reflections'],
    publishDate: '2026-10-04',
    featured: true,
    status: 'published',
    lang: 'en',
    coverPreset: 'forest',
    coverTitle: 'Research & Learning Notes',
    coverSubtitle: 'Turning daily reading into structured knowledge',
    coverUrl: '',
    imageAlt: 'Illustration for Research and Learning Notes',
    excerpt:
      'Why documenting what we read, question, and observe every week builds a lasting foundation for deeper research and clearer writing.',
    content: `Many great essays and projects begin as humble margin notes. Without a structured place to capture ideas, most of what we read fades within weeks.

## What Belongs in a Learning Journal?

- **Core Questions:** Problems you are currently trying to understand.
- **Reading Syntheses:** Key arguments from books and articles written in your own words.
- **Field Observations:** Notes on education, technology, and social development around us.

## Writing in Public

Sharing structured learning notes openly invites constructive feedback from fellow learners and creates a living archive of intellectual growth.`,
  },
  {
    id: 'youth-leadership-and-social-development',
    slug: 'youth-leadership-and-social-development',
    title: 'Youth Leadership and Community-Centered Social Development',
    category: 'Youth Development',
    tags: ['Leadership', 'History and Society', 'Social Impact'],
    publishDate: '2026-09-28',
    featured: false,
    status: 'published',
    lang: 'en',
    coverPreset: 'terracotta',
    coverTitle: 'Youth & Social Development',
    coverSubtitle: 'Empathy, responsibility, and collaborative action',
    coverUrl: '',
    imageAlt: 'Editorial graphic for Youth and Social Development',
    excerpt:
      'Leadership is not defined by titles. It begins with listening deeply to community needs, learning continuously, and taking thoughtful local action.',
    content: `When we talk about leadership among students and young people, we often focus on public speaking or formal positions. Yet the most enduring social development starts with empathy, careful observation, and ethical responsibility.

## Three Pillars of Constructive Youth Leadership

### 1. Empathy and Active Listening

Understanding social challenges requires listening to people's lived experiences before proposing solutions.

### 2. Knowledge Sharing

Making educational resources, digital literacy, and research accessible in both Bengali and English helps bridge opportunity gaps.

### 3. Consistency Over Spectacle

Small, sustained initiatives in education and community awareness create deeper long-term value than one-off events.`,
  },
  {
    id: 'psychology-of-deep-focus-in-digital-age',
    slug: 'psychology-of-deep-focus-in-digital-age',
    title: 'The Psychology of Deep Focus in an Age of Constant Notifications',
    category: 'Psychology',
    tags: ['Psychology', 'Technology', 'Personal Reflections'],
    publishDate: '2026-09-19',
    featured: false,
    status: 'published',
    lang: 'en',
    coverPreset: 'teal',
    coverTitle: 'Attention & Deep Focus',
    coverSubtitle: 'Protecting mental clarity in a noisy digital world',
    coverUrl: '',
    imageAlt: 'Illustration for Psychology of Deep Focus',
    excerpt:
      'Our attention is our scarcest cognitive resource. Exploring how environment design and intentional digital habits protect deep reading and reflection.',
    content: `Modern digital platforms are engineered to capture attention in fragments. For students, writers, and researchers, fragmented attention makes deep comprehension difficult.

## Designing a Calm Digital Workspace

By setting aside uninterrupted blocks for reading and writing, silencing non-essential alerts, and choosing calm tools over noisy feeds, we reclaim the mental space required for original thought.`,
  },
];

export const STARTER_RESEARCH = [
  {
    id: 'ai-digital-literacy',
    area: 'AI & Digital Literacy in Education',
    status: 'Ongoing Learning Note',
    description:
      'Exploring how students and self-learners can use AI tools ethically and effectively for bilingual study, comprehension, and research organization.',
    relatedCategory: 'Artificial Intelligence',
    sortOrder: 1,
  },
  {
    id: 'accessible-education-youth',
    area: 'Accessible Education & Youth Development',
    status: 'Inquiry Theme',
    description:
      'Studying models of peer learning, open educational resources, and community-driven youth empowerment in developing contexts.',
    relatedCategory: 'Education',
    sortOrder: 2,
  },
  {
    id: 'psychology-of-learning',
    area: 'Psychology of Learning & Attention',
    status: 'Reading Track',
    description:
      'Investigating cognitive habits, metacognition, reflective writing, and sustained attention in digital environments.',
    relatedCategory: 'Psychology',
    sortOrder: 3,
  },
  {
    id: 'tech-history-society',
    area: 'Technology, History & Social Change',
    status: 'Essay Series',
    description:
      'Examining how information technologies shape civic awareness, culture, and social development.',
    relatedCategory: 'History and Society',
    sortOrder: 4,
  },
];

export const STARTER_PROJECTS = [
  {
    id: 'personal-knowledge-archive',
    title: 'Personal Knowledge & Writing Archive',
    category: 'Digital Garden & Blog',
    status: 'Active',
    description:
      'A bilingual (English & Bengali) platform documenting essays, book notes, research questions, and reflections on education, AI, and society.',
    linkText: 'Explore Articles',
    targetUrl: '/#blog',
    sortOrder: 1,
  },
  {
    id: 'bilingual-research-notes',
    title: 'Bilingual Study & Research Notes Initiative',
    category: 'Learning Project',
    status: 'Ongoing',
    description:
      'Organizing clear, beginner-friendly study notes on technology, artificial intelligence, and critical thinking for fellow learners.',
    linkText: 'View Research Notes',
    targetUrl: '/#research',
    sortOrder: 2,
  },
  {
    id: 'student-resource-directory',
    title: 'Curated Student Resource Directory',
    category: 'Open Resource Collection',
    status: 'Active',
    description:
      'A handpicked collection of free learning platforms, research tools, writing guides, and ethical AI workflows for students.',
    linkText: 'Browse Resources',
    targetUrl: '/#resources',
    sortOrder: 3,
  },
];

export const STARTER_RESOURCES = [
  {
    id: 'google-scholar-openalex',
    title: 'Google Scholar & OpenAlex',
    type: 'Academic & Literature Discovery',
    description:
      'Free search engines for exploring peer-reviewed papers, preprints, and foundational research across disciplines.',
    url: 'https://scholar.google.com/',
    sortOrder: 1,
  },
  {
    id: 'zotero-reference-manager',
    title: 'Zotero (Free Reference Manager)',
    type: 'Research Organization',
    description:
      'An open-source, free tool to collect, organize, annotate, and cite research articles and reading materials.',
    url: 'https://www.zotero.org/',
    sortOrder: 2,
  },
  {
    id: 'khan-mit-ocw',
    title: 'Khan Academy & MIT OpenCourseWare',
    type: 'Self-Paced Learning',
    description:
      'World-class free courses covering mathematics, computer science, humanities, and foundational sciences.',
    url: 'https://ocw.mit.edu/',
    sortOrder: 3,
  },
  {
    id: 'notebooklm-study-tools',
    title: 'NotebookLM & Responsible AI Study Tools',
    type: 'AI for Learning',
    description:
      'Grounded AI research notebooks that help analyze your own uploaded study notes and documents with citations.',
    url: 'https://notebooklm.google/',
    sortOrder: 4,
  },
];

export const STARTER_DISCUSSIONS = [
  {
    id: 'ai-critical-thinking',
    topic: 'AI & Critical Thinking',
    question:
      'How can students use AI tools daily while strengthening—rather than weakening—their own analytical writing and problem-solving skills?',
    bnQuestion:
      'কৃত্রিম বুদ্ধিমত্তা (AI) ব্যবহারের পাশাপাশি শিক্ষার্থীরা কীভাবে নিজেদের মৌলিক চিন্তা ও লেখার দক্ষতা আরও শক্তিশালী করতে পারে?',
    sortOrder: 1,
  },
  {
    id: 'education-self-learning',
    topic: 'Education & Self-Learning',
    question:
      'What habits or free resources have helped you the most in learning outside the traditional classroom?',
    bnQuestion:
      'প্রাতিষ্ঠানিক ক্লাসরুমের বাইরে স্বশিক্ষায় কোন অভ্যাস বা উন্মুক্ত রিসোর্সগুলো আপনাকে সবচেয়ে বেশি সাহায্য করেছে?',
    sortOrder: 2,
  },
  {
    id: 'youth-social-dev',
    topic: 'Youth & Social Development',
    question:
      'What small, practical initiatives can students start locally to promote reading culture and digital literacy?',
    bnQuestion:
      'পাঠাভ্যাস ও ডিজিটাল সচেতনতা বাড়াতে শিক্ষার্থীরা স্থানীয়ভাবে কী ধরনের ছোট ও কার্যকর উদ্যোগ নিতে পারে?',
    sortOrder: 3,
  },
];
