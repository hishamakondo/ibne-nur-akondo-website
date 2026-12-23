/**
 * Firebase Web Modular SDK (v11.4.0 via gstatic CDN) client for Ibne Nur Akondo's website.
 * Strictly passes firebaseConfig.firestoreDatabaseId and wraps every operation with structured error handling.
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getCountFromServer,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const ADMIN_EMAIL = 'hisham.eminent@gmail.com';

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

let app = null;
let auth = null;
let db = null;
let googleProvider = null;
let initPromise = null;
let firebaseAvailable = false;

export function handleFirestoreError(error, operationType, path) {
  const user = auth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo: Array.isArray(user?.providerData)
        ? user.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
        : [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isFirebaseReady() {
  return firebaseAvailable && Boolean(db) && Boolean(auth);
}

export function getCurrentUser() {
  return auth?.currentUser || null;
}

export async function initFirebase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const resp = await fetch('/firebase-applet-config.json');
      if (!resp.ok) throw new Error(`Config fetch failed: ${resp.status}`);
      const cfg = await resp.json();
      if (!cfg?.projectId || !cfg?.firestoreDatabaseId) {
        throw new Error('Missing Firebase projectId or firestoreDatabaseId.');
      }
      app = initializeApp(cfg);
      auth = getAuth(app);
      // CRITICAL: Always pass cfg.firestoreDatabaseId (never rely on '(default)')
      db = getFirestore(app, cfg.firestoreDatabaseId);
      googleProvider = new GoogleAuthProvider();
      firebaseAvailable = true;
      testConnection();
      return { ready: true, auth, db };
    } catch (err) {
      console.warn('Firebase initialization skipped or unavailable:', err);
      firebaseAvailable = false;
      return { ready: false, error: err };
    }
  })();
  return initPromise;
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeAuth(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  await initFirebase();
  if (!auth || !googleProvider) throw new Error('Firebase Auth is not ready.');
  return signInWithPopup(auth, googleProvider);
}

export async function logOut() {
  if (!auth) return;
  return signOut(auth);
}

export async function checkIsAdmin(user) {
  if (!user || !user.emailVerified) return false;
  if (String(user.email || '').toLowerCase() === ADMIN_EMAIL) return true;
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function docToObj(snap) {
  return { id: snap.id, ...snap.data() };
}

// ---------- Site Settings ----------
export async function fetchSiteSettings() {
  if (!db) return null;
  const path = 'site_settings/main';
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'main'));
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveSiteSettings(payload) {
  const path = 'site_settings/main';
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// ---------- Articles ----------
export async function fetchPublishedArticles(maxItems = 50) {
  if (!db) return [];
  const path = 'articles';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchAllArticlesAdmin(maxItems = 100) {
  if (!db) return [];
  const path = 'articles';
  try {
    const q = query(collection(db, path), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createArticle(id, data, user) {
  const path = `articles/${id}`;
  try {
    await setDoc(doc(db, 'articles', id), {
      ...data,
      authorId: user.uid,
      authorName: (data.authorName || user.displayName || 'Ibne Nur Akondo').slice(0, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateArticle(id, data) {
  const path = `articles/${id}`;
  try {
    await updateDoc(doc(db, 'articles', id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteArticleDoc(id) {
  const path = `articles/${id}`;
  try {
    await deleteDoc(doc(db, 'articles', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Article Comments ----------
export async function fetchArticleComments(articleId, maxItems = 50) {
  if (!db) return [];
  const path = `articles/${articleId}/comments`;
  try {
    const q = query(collection(db, 'articles', articleId, 'comments'), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addArticleComment(articleId, content, user) {
  const path = `articles/${articleId}/comments`;
  try {
    const ref = await addDoc(collection(db, 'articles', articleId, 'comments'), {
      articleId,
      authorId: user.uid,
      authorName: String(user.displayName || 'Reader').slice(0, 100),
      content: String(content).trim().slice(0, 2500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteArticleComment(articleId, commentId) {
  const path = `articles/${articleId}/comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'articles', articleId, 'comments', commentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Article Likes ----------
export async function getArticleLikeState(articleId, userId) {
  if (!db) return { count: 0, liked: false };
  const path = `articles/${articleId}/likes`;
  try {
    const q = query(collection(db, 'articles', articleId, 'likes'), where('articleId', '==', articleId));
    const countSnap = await getCountFromServer(q);
    let liked = false;
    if (userId) {
      const userSnap = await getDoc(doc(db, 'articles', articleId, 'likes', userId));
      liked = userSnap.exists();
    }
    return { count: countSnap.data().count || 0, liked };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function toggleArticleLike(articleId, userId, currentlyLiked) {
  const path = `articles/${articleId}/likes/${userId}`;
  try {
    const ref = doc(db, 'articles', articleId, 'likes', userId);
    if (currentlyLiked) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      articleId,
      userId,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    handleFirestoreError(err, currentlyLiked ? OperationType.DELETE : OperationType.CREATE, path);
  }
}

// ---------- Simple Ordered Public Collections (projects, research, resources, discussions) ----------
async function fetchOrderedCollection(colName, maxItems = 50) {
  if (!db) return [];
  try {
    const q = query(collection(db, colName), where('sortOrder', '>=', 0), orderBy('sortOrder', 'asc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, colName);
  }
}

async function createOrderedDoc(colName, id, data) {
  const path = `${colName}/${id}`;
  try {
    await setDoc(doc(db, colName, id), {
      ...data,
      sortOrder: Number.isFinite(Number(data.sortOrder)) ? Math.max(0, Math.min(10000, Number(data.sortOrder))) : 10,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

async function updateOrderedDoc(colName, id, data) {
  const path = `${colName}/${id}`;
  try {
    await updateDoc(doc(db, colName, id), {
      ...data,
      ...(data.sortOrder !== undefined
        ? { sortOrder: Math.max(0, Math.min(10000, Number(data.sortOrder) || 0)) }
        : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

async function deleteDocByCol(colName, id) {
  const path = `${colName}/${id}`;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export const fetchProjects = () => fetchOrderedCollection('projects');
export const createProject = (id, data) => createOrderedDoc('projects', id, data);
export const updateProject = (id, data) => updateOrderedDoc('projects', id, data);
export const deleteProject = (id) => deleteDocByCol('projects', id);

export const fetchResearch = () => fetchOrderedCollection('research');
export const createResearch = (id, data) => createOrderedDoc('research', id, data);
export const updateResearch = (id, data) => updateOrderedDoc('research', id, data);
export const deleteResearch = (id) => deleteDocByCol('research', id);

export const fetchResources = () => fetchOrderedCollection('resources');
export const createResource = (id, data) => createOrderedDoc('resources', id, data);
export const updateResource = (id, data) => updateOrderedDoc('resources', id, data);
export const deleteResource = (id) => deleteDocByCol('resources', id);

export const fetchDiscussions = () => fetchOrderedCollection('discussions');
export const createDiscussion = (id, data) => createOrderedDoc('discussions', id, data);
export const updateDiscussion = (id, data) => updateOrderedDoc('discussions', id, data);
export const deleteDiscussion = (id) => deleteDocByCol('discussions', id);

// ---------- Discussion Responses ----------
export async function fetchDiscussionResponses(discussionId, maxItems = 40) {
  if (!db) return [];
  const path = `discussions/${discussionId}/responses`;
  try {
    const q = query(
      collection(db, 'discussions', discussionId, 'responses'),
      where('discussionId', '==', discussionId),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addDiscussionResponse(discussionId, content, user) {
  const path = `discussions/${discussionId}/responses`;
  try {
    await addDoc(collection(db, 'discussions', discussionId, 'responses'), {
      discussionId,
      authorId: user.uid,
      authorName: String(user.displayName || 'Reader').slice(0, 100),
      content: String(content).trim().slice(0, 2500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteDiscussionResponse(discussionId, responseId) {
  const path = `discussions/${discussionId}/responses/${responseId}`;
  try {
    await deleteDoc(doc(db, 'discussions', discussionId, 'responses', responseId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// ---------- Private Owner Notes ----------
export async function fetchPrivateNotes(ownerUid, maxItems = 100) {
  if (!db || !ownerUid) return [];
  const path = 'notes';
  try {
    const q = query(collection(db, path), where('ownerId', '==', ownerUid), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createPrivateNote(id, data, ownerUid) {
  const path = `notes/${id}`;
  try {
    await setDoc(doc(db, 'notes', id), {
      title: String(data.title || '').trim().slice(0, 180),
      category: String(data.category || 'Idea').trim().slice(0, 80),
      content: String(data.content || '').slice(0, 40000),
      pinned: Boolean(data.pinned),
      ownerId: ownerUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updatePrivateNote(id, data) {
  const path = `notes/${id}`;
  try {
    await updateDoc(doc(db, 'notes', id), {
      title: String(data.title || '').trim().slice(0, 180),
      category: String(data.category || 'Idea').trim().slice(0, 80),
      content: String(data.content || '').slice(0, 40000),
      pinned: Boolean(data.pinned),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deletePrivateNote(id) {
  return deleteDocByCol('notes', id);
}

// ---------- Contact Messages ----------
export async function submitContactMessage(payload) {
  const path = 'messages';
  try {
    await addDoc(collection(db, path), {
      name: String(payload.name).trim().slice(0, 120),
      email: String(payload.email).trim().slice(0, 254),
      subject: String(payload.subject).trim().slice(0, 180),
      message: String(payload.message).trim().slice(0, 4000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchContactMessages(maxItems = 100) {
  if (!db) return [];
  const path = 'messages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(docToObj);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function setMessageStatus(id, status) {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMessage(id) {
  return deleteDocByCol('messages', id);
}

// ---------- Explicit One-Click Starter Import (Admin Only) ----------
export async function seedStarterContent(seed, user) {
  if (!db || !user) return;
  await saveSiteSettings(seed.settings);

  for (const a of seed.articles) {
    const { id, ...rest } = a;
    await createArticle(id, { ...rest, authorName: seed.settings.ownerName }, user);
  }
  for (const p of seed.projects) {
    const { id, ...rest } = p;
    await createProject(id, rest);
  }
  for (const r of seed.research) {
    const { id, ...rest } = r;
    await createResearch(id, rest);
  }
  for (const res of seed.resources) {
    const { id, ...rest } = res;
    await createResource(id, rest);
  }
  for (const d of seed.discussions) {
    const { id, ...rest } = d;
    await createDiscussion(id, rest);
  }
}
