const express = require('express');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Health check
app.get('/health', (req, res) => res.json({ status: 'Skjalvís er lifandi ✅' }));

// Root — serve index.html
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// Catch-all fyrir SPA routing
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// --- Textaspurning ---
app.post('/ask', async (req, res) => {
  const { text, question } = req.body;
  if (!text || !question) return res.json({ answer: 'Vantar texta eða spurningu.' });

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: `Skjal:\n\n${text}\n\nSpurning: ${question}\n\nSvarðu á íslensku.`
      }]
    });
    res.json({ answer: response.content[0].text });
  } catch (err) {
    res.json({ answer: 'Villa: ' + err.message });
  }
});

// --- Myndaspurning ---
app.post('/ask-image', async (req, res) => {
  const { image, mediaType, question } = req.body;
  if (!image || !question) return res.json({ answer: 'Vantar mynd eða spurningu.' });

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType || 'image/jpeg', data: image } },
          { type: 'text', text: `Spurning: ${question}\n\nSvarðu á íslensku.` }
        ]
      }]
    });
    res.json({ answer: response.content[0].text });
  } catch (err) {
    res.json({ answer: 'Villa: ' + err.message });
  }
});

app.listen(PORT, () => console.log(`Skjalvís keyrir á port ${PORT}`));
