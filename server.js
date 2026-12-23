import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const LOCAL_FIREBASE_CONFIG_PATH = path.join(__dirname, 'firebase-applet-config.json');

// Do not expose server, config, security specs, or dependency files directly
const blockedPaths = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/bun.lock',
  '/metadata.json',
  '/firestore.rules',
  '/firebase-blueprint.json',
  '/firebase-applet-config.json',
  '/firebase-applet-config.example.json',
  '/security_spec.md',
  '/eslint.config.mjs',
]);

function readEnvFirebaseConfig() {
  if (process.env.FIREBASE_APPLET_CONFIG_JSON) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_APPLET_CONFIG_JSON);
      if (parsed?.projectId && parsed?.firestoreDatabaseId) {
        return parsed;
      }
    } catch (err) {
      console.warn('Invalid FIREBASE_APPLET_CONFIG_JSON:', err.message);
    }
  }

  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_FIRESTORE_DATABASE_ID) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      appId: process.env.FIREBASE_APP_ID || '',
      apiKey: process.env.FIREBASE_API_KEY || '',
      authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
      firestoreDatabaseId: process.env.FIREBASE_FIRESTORE_DATABASE_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
      measurementId: process.env.FIREBASE_MEASUREMENT_ID || '',
      oAuthClientId: process.env.FIREBASE_OAUTH_CLIENT_ID || '',
      recaptchaSiteKey: process.env.FIREBASE_RECAPTCHA_SITE_KEY || '',
    };
  }

  return null;
}

function readLocalFirebaseConfig() {
  if (!fs.existsSync(LOCAL_FIREBASE_CONFIG_PATH)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_FIREBASE_CONFIG_PATH, 'utf8'));
    if (parsed?.projectId && parsed?.firestoreDatabaseId) {
      return parsed;
    }
  } catch (err) {
    console.warn('Failed to parse local firebase-applet-config.json:', err.message);
  }
  return null;
}

app.get('/firebase-applet-config.json', (req, res) => {
  const cfg = readEnvFirebaseConfig() || readLocalFirebaseConfig();
  if (!cfg) {
    return res.status(404).json({ error: 'Firebase configuration is not set.' });
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.json(cfg);
});

app.use((req, res, next) => {
  const reqPath = req.path;
  if (
    blockedPaths.has(reqPath) ||
    reqPath.endsWith('.test.js') ||
    reqPath.startsWith('/node_modules') ||
    reqPath.split('/').some((segment) => segment.startsWith('.'))
  ) {
    return res.status(404).send('Not Found');
  }
  return next();
});

app.use(
  express.static(__dirname, {
    index: 'index.html',
    dotfiles: 'ignore',
  })
);

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
