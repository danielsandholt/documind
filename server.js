const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

// Serve static files from public/
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json({ limit: '50mb' }));

const CLAUDE_KEY = process.env.CLAUDE_KEY;
if (!CLAUDE_KEY) console.log('⚠️ CLAUDE_KEY vantar');

async function askClaude(text) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 2000, system: 'Þú ert Skjalvís, AI aðstoðarmaður sem les íslensk skjöl. Svaraðu á íslensku.', messages: [{ role: 'user', content: text }] })
  });
  return (await res.json()).content?.[0]?.text || 'Villa';
}

async function askClaudeWithImage(base64, mime, text) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': CLAUDE_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 2000, system: 'Þú ert Skjalvís, AI aðstoðarmaður sem les íslensk skjöl. Svaraðu á íslensku.', messages: [{ role: 'user', content: [{ type: 'text', text }, { type: 'image', source: { type: 'base64', media_type: mime, data: base64 } }] }] })
  });
  return (await res.json()).content?.[0]?.text || 'Villa';
}

app.post('/ask', async (req, res) => {
  try { res.json({ answer: await askClaude(req.body.text) }); }
  catch (e) { res.json({ answer: 'Villa: ' + e.message }); }
});

app.post('/ask-image', async (req, res) => {
  try { res.json({ answer: await askClaudeWithImage(req.body.image, req.body.mime, req.body.text || 'Hvað stendur í þessu skjali?') }); }
  catch (e) { res.json({ answer: 'Villa: ' + e.message }); }
});

// All routes send index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Skjalvís keyrir á port ${PORT}`));
