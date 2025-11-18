// server.js (verbose debug logging version)
// Paste this over your current server.js and restart the process.

require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = '0.0.0.0'; // Listen on all network interfaces
const MAX_UPLOAD_MB = parseInt(process.env.MAX_UPLOAD_MB || '500', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

// Status constants
const STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

// Middleware
app.use(cors());
app.use(express.json({ limit: '5mb' })); // small JSON bodies expected

// Directories / data files
const uploadsDir = path.join(__dirname, 'uploads');
const templatesDir = path.join(__dirname, 'templates');
const outputsDir = path.join(__dirname, 'outputs');
const jobsDir = path.join(__dirname, 'jobs');
const usersFile = path.join(__dirname, 'users.json');
const templatesIndexFile = path.join(__dirname, 'templates.json');
const purchasesFile = path.join(__dirname, 'purchases.json');

[uploadsDir, templatesDir, outputsDir, jobsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Ensure JSON data files exist
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, JSON.stringify([]));
if (!fs.existsSync(templatesIndexFile)) fs.writeFileSync(templatesIndexFile, JSON.stringify([]));
if (!fs.existsSync(purchasesFile)) fs.writeFileSync(purchasesFile, JSON.stringify([]));

function safeReadJson(filePath, fallback = []) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to read JSON file ${filePath}:`, e);
    return fallback;
  }
}

function safeWriteJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// Users helpers
function readUsers() {
  return safeReadJson(usersFile, []);
}

function writeUsers(users) {
  safeWriteJson(usersFile, users);
}

// Template index helpers
function readTemplatesIndex() {
  return safeReadJson(templatesIndexFile, []);
}

function writeTemplatesIndex(templates) {
  safeWriteJson(templatesIndexFile, templates);
}

// Purchases helpers
function readPurchases() {
  return safeReadJson(purchasesFile, []);
}

function writePurchases(purchases) {
  safeWriteJson(purchasesFile, purchases);
}

// Simple request logger (very helpful)
app.use((req, res, next) => {
  const now = new Date().toISOString();
  const contentLength = req.headers['content-length'] || 'unknown';
  console.log(`[${now}] ▶ ${req.method} ${req.originalUrl} from ${req.ip} - Content-Length: ${contentLength}`);
  // show query and small body for debugging
  if (Object.keys(req.query || {}).length > 0) console.log('   query:', req.query);
  // Do not log large bodies; only show keys if multipart
  next();
});

/**
 * Robust file type checker - accepts by extension first, then MIME type
 */
function isAllowedFile(file, fieldname) {
  const ext = (path.extname(file.originalname) || '').toLowerCase();
  const mimeType = (file.mimetype || '').toLowerCase();
  const fileName = (file.originalname || '').toLowerCase();

  const videoExts = ['.mp4', '.mov', '.avi', '.webm', '.mkv', '.m4v', '.flv', '.wmv', '.3gp', '.3g2'];
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.svg'];

  if (fieldname === 'file') {
    if (videoExts.includes(ext) || imageExts.includes(ext)) {
      console.log(`✅ File allowed by extension: ${ext}`);
      return true;
    }
    if (mimeType.startsWith('video/') || mimeType.startsWith('image/')) {
      console.log(`✅ File allowed by MIME type: ${mimeType}`);
      return true;
    }
    if (mimeType === 'application/octet-stream' && videoExts.includes(ext)) {
      console.log(`✅ File allowed (octet-stream with video ext): ${ext}`);
      return true;
    }
    console.log(`❌ File rejected - ext: ${ext}, mime: ${mimeType}, name: ${fileName}`);
    return false;
  }

  if (fieldname === 'template') {
    if (videoExts.includes(ext)) {
      console.log(`✅ Template allowed by extension: ${ext}`);
      return true;
    }
    if (mimeType.startsWith('video/')) {
      console.log(`✅ Template allowed by MIME type: ${mimeType}`);
      return true;
    }
    if (mimeType === 'application/octet-stream' && videoExts.includes(ext)) {
      console.log(`✅ Template allowed (octet-stream with video ext): ${ext}`);
      return true;
    }
    console.log(`❌ Template rejected - ext: ${ext}, mime: ${mimeType}, name: ${fileName}`);
    return false;
  }

  return false;
}

/**
 * Multer configuration (disk storage)
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'template') cb(null, templatesDir);
    else cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${randomUUID()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log('📁 multer fileFilter ->', { fieldname: file.fieldname, originalname: file.originalname, mimetype: file.mimetype, size: file.size || 'unknown' });
    try {
      if (isAllowedFile(file, file.fieldname)) {
        console.log('   ✅ ACCEPTED');
        return cb(null, true);
      }
      const errorMsg = `Invalid file type for ${file.fieldname}: ${file.mimetype || 'unknown'} (${path.extname(file.originalname) || 'no extension'}). Allowed: ${file.fieldname === 'file' ? 'videos/images' : 'videos only'}`;
      console.log('   ❌ REJECTED:', errorMsg);
      return cb(new Error(errorMsg));
    } catch (e) {
      console.error('   ⚠️ fileFilter exception:', e);
      return cb(new Error('File validation error: ' + e.message));
    }
  },
});

// Error handler for multer and other errors
function handleMulterError(err, req, res, next) {
  console.error('Multer/Upload error:', err && err.message ? err.message : err);
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'File too large. Maximum size exceeded.' });
    if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ error: 'Too many files.' });
    if (err.code === 'LIMIT_UNEXPECTED_FILE') return res.status(400).json({ error: 'Unexpected file field.' });
    return res.status(400).json({ error: err.message || 'File upload error' });
  }
  if (err) return res.status(400).json({ error: err.message || 'Upload/validation error' });
  next();
}

// In-memory jobs map + file persistence
const jobs = new Map();

function saveJob(jobId, jobData) {
  jobs.set(jobId, jobData);
  const jobFile = path.join(jobsDir, `${jobId}.json`);
  fs.writeFileSync(jobFile, JSON.stringify(jobData, null, 2));
}

function loadJob(jobId) {
  if (jobs.has(jobId)) return jobs.get(jobId);
  const jobFile = path.join(jobsDir, `${jobId}.json`);
  if (fs.existsSync(jobFile)) {
    const jobData = JSON.parse(fs.readFileSync(jobFile, 'utf8'));
    jobs.set(jobId, jobData);
    return jobData;
  }
  return null;
}

/**
 * Simulated processing (MVP) - copies media into outputs and updates job progress.
 */
async function processVideo(jobId, mediaPath, templatePath, params) {
  console.log(`\n🎬 Starting processing for job ${jobId}`);
  console.log(`   Media: ${mediaPath}`);
  console.log(`   Template: ${templatePath}`);

  try {
    if (!fs.existsSync(mediaPath)) {
      throw new Error(`Media file not found: ${mediaPath}`);
    }
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template file not found: ${templatePath}`);
    }

    saveJob(jobId, { id: jobId, status: STATUS.PROCESSING, progress: 0, message: 'Initializing...' });

    const steps = [
      { progress: 20, message: 'Loading media...' },
      { progress: 40, message: 'Applying template...' },
      { progress: 60, message: 'Processing video...' },
      { progress: 80, message: 'Rendering effects...' },
      { progress: 90, message: 'Finalizing...' },
    ];

    for (const step of steps) {
      await new Promise((r) => setTimeout(r, 700));
      saveJob(jobId, { id: jobId, status: STATUS.PROCESSING, progress: step.progress, message: step.message });
      console.log(`   📊 Progress: ${step.progress}% - ${step.message}`);
    }

    const mediaExt = path.extname(mediaPath);
    const outputFileName = `output-${jobId}${mediaExt}`;
    const outputPath = path.join(outputsDir, outputFileName);

    if (!fs.existsSync(outputsDir)) {
      fs.mkdirSync(outputsDir, { recursive: true });
    }

    console.log(`   📝 Copying to: ${outputPath}`);
    fs.copyFileSync(mediaPath, outputPath);
    console.log(`   ✅ File copied successfully`);

    if (!fs.existsSync(outputPath)) {
      throw new Error(`Output file was not created: ${outputPath}`);
    }

    const outputStats = fs.statSync(outputPath);
    console.log(`   ✅ Output file created: ${outputStats.size} bytes`);

    saveJob(jobId, {
      id: jobId,
      status: STATUS.COMPLETED,
      progress: 100,
      resultUrl: `/outputs/${outputFileName}`,
      message: 'Processing completed successfully',
      mediaPath,
      templatePath,
      params,
    });

    console.log(`   ✅ Job ${jobId} completed successfully!\n`);
  } catch (error) {
    console.error(`   ❌ Processing error for job ${jobId}:`, error && error.message ? error.message : error);
    console.error(`   Stack:`, error.stack || 'no stack');
    saveJob(jobId, {
      id: jobId,
      status: STATUS.FAILED,
      progress: 0,
      error: error.message || 'Processing failed',
      errorDetails: error.stack || null,
    });
  }
}

/**
 * Routes
 */

// Health
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// --- Auth middleware ---
function authRequired(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const [, token] = header.split(' ');
    if (!token) {
      return res.status(401).json({ error: 'Missing Authorization header' });
    }
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      if (requiredRole && payload.role !== requiredRole) {
        return res.status(403).json({ error: 'Forbidden: insufficient role' });
      }
      next();
    } catch (err) {
      console.error('Auth error:', err);
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

// --- Simple auth (file-based, demo only) ---
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const users = readUsers();
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Basic role handling: default to "customer" if not provided / invalid
    const normalizedRole =
      role && (role === 'creator' || role === 'customer') ? role : 'customer';

    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      id: randomUUID(),
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
      role: normalizedRole,
    };
    users.push(user);
    writeUsers(users);

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({
      error: 'Failed to create account',
      details: err && err.message ? err.message : String(err),
    });
  }
});

app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const users = readUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'customer',
      },
    });
  } catch (err) {
    console.error('Signin error:', err);
    return res.status(500).json({ error: 'Failed to sign in' });
  }
});

// Debug info route (show where server is running + env + directories)
app.get('/api/debug', (req, res) => {
  const info = {
    pid: process.pid,
    node: process.version,
    platform: process.platform,
    uptimeSeconds: process.uptime(),
    env: {
      PORT: PORT,
      NODE_ENV: process.env.NODE_ENV || 'development',
    },
    dirs: {
      uploadsDir,
      templatesDir,
      outputsDir,
      jobsDir,
    },
    memoryUsage: process.memoryUsage(),
  };
  return res.json(info);
});

// Upload a single template (optional)
const uploadTemplateMulter = upload.single('template');
app.post('/api/upload-template', (req, res, next) => {
  uploadTemplateMulter(req, res, (err) => {
    if (err) return handleMulterError(err, req, res, next);
    try {
      if (!req.file) return res.status(400).json({ error: 'No template file uploaded' });
      return res.json({
        templateId: req.file.filename,
        templateUrl: `${req.protocol}://${req.get('host')}/templates/${req.file.filename}`,
        message: 'Template uploaded successfully',
      });
    } catch (error) {
      console.error('Upload template error:', error);
      return next(error);
    }
  });
});

// Register a template in the marketplace (creator only, after upload-template)
// Expects: { templateId, name, price }
app.post('/api/templates', authRequired('creator'), (req, res) => {
  try {
    const { templateId, name, price } = req.body || {};
    if (!templateId || !name) {
      return res.status(400).json({ error: 'templateId and name are required' });
    }

    const templates = readTemplatesIndex();
    const existing = templates.find((t) => t.templateId === templateId);
    if (existing) {
      return res.status(409).json({ error: 'Template already registered' });
    }

    const numericPrice = typeof price === 'number' ? price : parseFloat(price || '0') || 0;

    const templateEntry = {
      id: randomUUID(),
      templateId,
      name,
      ownerId: req.user.id,
      price: numericPrice,
      createdAt: new Date().toISOString(),
    };
    templates.push(templateEntry);
    writeTemplatesIndex(templates);

    return res.status(201).json(templateEntry);
  } catch (err) {
    console.error('Create template error:', err);
    return res.status(500).json({ error: 'Failed to register template' });
  }
});

// Public list of templates
app.get('/api/templates', (req, res) => {
  const templates = readTemplatesIndex();
  return res.json(templates);
});

// Templates owned by current creator
app.get('/api/me/templates', authRequired('creator'), (req, res) => {
  const templates = readTemplatesIndex().filter((t) => t.ownerId === req.user.id);
  return res.json(templates);
});

// Purchase a template (customer only)
app.post('/api/templates/:templateId/purchase', authRequired('customer'), (req, res) => {
  try {
    const { templateId } = req.params;
    const templates = readTemplatesIndex();
    const template = templates.find((t) => t.id === templateId || t.templateId === templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const purchases = readPurchases();
    const already = purchases.find((p) => p.userId === req.user.id && p.templateId === template.id);
    if (already) {
      return res.status(200).json(already);
    }

    const purchase = {
      id: randomUUID(),
      userId: req.user.id,
      templateId: template.id,
      createdAt: new Date().toISOString(),
    };
    purchases.push(purchase);
    writePurchases(purchases);

    return res.status(201).json(purchase);
  } catch (err) {
    console.error('Purchase template error:', err);
    return res.status(500).json({ error: 'Failed to purchase template' });
  }
});

// Purchases of current user (customer)
app.get('/api/me/purchases', authRequired(), (req, res) => {
  const purchases = readPurchases().filter((p) => p.userId === req.user.id);
  return res.json(purchases);
});

// Render endpoint (expects multipart: file + template; params optional)
const multerUpload = upload.fields([{ name: 'file', maxCount: 1 }, { name: 'template', maxCount: 1 }]);
app.post('/api/render', (req, res, next) => {
  multerUpload(req, res, (err) => {
    if (err) return handleMulterError(err, req, res, next);

    console.log('\n=== /api/render called ===');
    console.log('req.files keys:', req.files ? Object.keys(req.files) : 'no files');
    if (req.files) {
      Object.keys(req.files).forEach((key) => {
        req.files[key].forEach((f, i) => {
          console.log(`  ${key}[${i}]:`, {
            fieldname: f.fieldname,
            originalname: f.originalname,
            filename: f.filename,
            mimetype: f.mimetype,
            size: f.size,
            path: f.path,
          });
        });
      });
    }
    console.log('req.body keys:', Object.keys(req.body || {}));

    (async () => {
      try {
        if (!req.files || !req.files.file || !req.files.template) {
          return res.status(400).json({ error: 'Both "file" (media) and "template" files are required. Use form fields named "file" and "template".' });
        }

        const mediaFile = req.files.file[0];
        const templateFile = req.files.template[0];

        const mediaPath = mediaFile.path;
        const templatePath = templateFile.path;

        let params = {};
        if (req.body.params) {
          try {
            params = typeof req.body.params === 'string' ? JSON.parse(req.body.params) : req.body.params;
          } catch (parseErr) {
            console.warn('Failed to parse params, using raw value:', parseErr);
            params = req.body.params || {};
          }
        }

        if (!fs.existsSync(mediaPath)) {
          console.error(`❌ Media file missing: ${mediaPath}`);
          return res.status(400).json({ error: 'Uploaded media file missing on server' });
        }
        if (!fs.existsSync(templatePath)) {
          console.error(`❌ Template file missing: ${templatePath}`);
          return res.status(400).json({ error: 'Uploaded template file missing on server' });
        }

        const mediaStats = fs.statSync(mediaPath);
        const templateStats = fs.statSync(templatePath);
        if (mediaStats.size === 0) {
          return res.status(400).json({ error: 'Uploaded media file is empty' });
        }
        if (templateStats.size === 0) {
          return res.status(400).json({ error: 'Uploaded template file is empty' });
        }

        console.log(`✅ Files validated - Media: ${mediaStats.size} bytes, Template: ${templateStats.size} bytes`);

        const jobId = randomUUID();
        console.log(`🆔 Created job ID: ${jobId}`);

        saveJob(jobId, { id: jobId, status: STATUS.PENDING, progress: 0, message: 'Job created, starting processing...' });

        processVideo(jobId, mediaPath, templatePath, params).catch((bgErr) => {
          console.error('❌ Background processing failed for job', jobId);
          console.error('   Error:', bgErr && bgErr.message ? bgErr.message : bgErr);
          console.error('   Stack:', bgErr && bgErr.stack ? bgErr.stack : 'no stack');
        });

        console.log(`✅ Returning job ID to client: ${jobId}\n`);
        return res.json({ jobId, statusUrl: `/api/status/${jobId}` });
      } catch (error) {
        console.error('❌ Render handler error:', error);
        console.error('   Stack:', error.stack || 'no stack');
        return res.status(500).json({
          error: error.message || 'Internal server error',
          details: process.env.NODE_ENV !== 'production' ? error.stack : undefined,
        });
      }
    })();
  });
});

// Status endpoint
app.get('/api/status/:jobId', (req, res) => {
  const { jobId } = req.params;
  const job = loadJob(jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  const result = { ...job };
  if (result.resultUrl && result.resultUrl.startsWith('/outputs/')) {
    result.resultUrl = `${req.protocol}://${req.get('host')}${result.resultUrl}`;
  }
  if (result.progress === undefined || result.progress === null) {
    result.progress = result.status === STATUS.PROCESSING ? 0 : result.status === STATUS.COMPLETED ? 100 : 0;
  }

  return res.json(result);
});

// List templates
app.get('/api/templates', (req, res) => {
  const templateFiles = fs
    .readdirSync(templatesDir)
    .filter((file) => {
      const ext = path.extname(file).toLowerCase();
      return ['.mp4', '.mov', '.avi', '.webm', '.mkv'].includes(ext);
    })
    .map((file) => ({
      id: file,
      name: file,
      url: `${req.protocol}://${req.get('host')}/templates/${file}`,
    }));
  res.json(templateFiles);
});

// Delete template
app.delete('/api/templates/:templateId', (req, res) => {
  const { templateId } = req.params;
  const templatePath = path.join(templatesDir, templateId);
  if (fs.existsSync(templatePath)) {
    fs.unlinkSync(templatePath);
    return res.json({ message: 'Template deleted successfully' });
  }
  return res.status(404).json({ error: 'Template not found' });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error && error.message ? error.message : error);
  const isDev = process.env.NODE_ENV !== 'production';
  res.status(500).json({ error: error.message || 'Internal server error', ...(isDev ? { stack: error.stack } : {}) });
});

// Global process handlers to catch silent crashes
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err && err.message ? err.message : err);
  console.error(err.stack || 'no stack');
  // do not exit to allow debugging in dev; in production you should exit and restart
});

process.on('unhandledRejection', (reason, p) => {
  console.error('UNHANDLED REJECTION at:', p, 'reason:', reason && reason.message ? reason.message : reason);
  if (reason && reason.stack) console.error(reason.stack);
});

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('=======================================================');
  console.log(`QuickReel backend listening on port ${PORT}`);
  console.log(`Access via:`);
  console.log(`- http://localhost:${PORT}`);
  console.log(`- http://127.0.0.1:${PORT}`);
  console.log(`- http://${require('os').hostname()}.local:${PORT} (if on local network)`);
  console.log(`PID: ${process.pid} | Node: ${process.version} | Platform: ${process.platform}`);
  console.log(`Uploads: ${uploadsDir}`);
  console.log(`Templates: ${templatesDir}`);
  console.log(`Outputs: ${outputsDir}`);
  console.log(`Jobs: ${jobsDir}`);
  console.log('=======================================================');
});

// Log server 'listening' event with address info
server.on('listening', () => {
  const addr = server.address();
  console.log('Server address info:', addr);
  
  // Additional network interface info
  const ifaces = require('os').networkInterfaces();
  Object.keys(ifaces).forEach((ifname) => {
    ifaces[ifname].forEach((iface) => {
      if ('IPv4' === iface.family && !iface.internal) {
        console.log(`Network: http://${iface.address}:${PORT} (${ifname})`);
      }
    });
  });
});

// Handle server errors
server.on('error', (error) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  switch (error.code) {
    case 'EACCES':
      console.error(`Port ${PORT} requires elevated privileges`);
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error(`Port ${PORT} is already in use`);
      process.exit(1);
      break;
    default:
      throw error;
  }
});
