import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { classifyEmergencyWithGemini } from './geminiClassifier.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  const hasGeminiKey = Boolean(
    process.env.GEMINI_API_KEY &&
      process.env.GEMINI_API_KEY.trim() !== '' &&
      process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here'
  );
  res.json({
    status: 'ok',
    service: 'LifeLine OS API Proxy',
    geminiConfigured: hasGeminiKey,
  });
});

app.post('/api/classify', async (req, res) => {
  const { description, location, bloodGroup } = req.body as {
    description?: string;
    location?: string;
    bloodGroup?: string;
  };

  if (!description || typeof description !== 'string' || description.trim().length < 5) {
    res.status(400).json({
      error: 'Please provide an emergency description of at least 5 characters.',
    });
    return;
  }

  const result = await classifyEmergencyWithGemini(description, location, bloodGroup);
  res.json(result);
});

// Serve built React app in production (e.g., when hosted on Render/Railway for a fixed URL)
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[LifeLine OS API] Server running on http://localhost:${PORT}`);
});
