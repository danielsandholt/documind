const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.post('/ask', async (req, res) => {
  const apiKey = req.body.apiKey || process.env.ANTHROPIC_API_KEY;
  const { text, question } = req.body;

  if (!apiKey) {
    return res.json({ 
      answer: 'ENGINN_API_LYKILL',
      message: 'Vinsamlegast settu inn API lykil.' 
    });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: 'Þú ert aðstoðarmaður sem svarar spurningum út frá texta. Svaraðu á íslensku.',
        messages: [
          { role: 'user', content: `Hér er textinn:\n\n${text}\n\nSpurning: ${question}` }
        ]
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      return res.json({ answer: `Villa frá API: ${data.error?.message || response.status}` });
    }

    res.json({ answer: data.content[0].text });
  } catch (err) {
    res.json({ answer: `Villa: ${err.message}` });
  }
});

app.get('/health', (req, res) => res.send('OK'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`DocuMind server keyrir á port ${PORT}`);
});