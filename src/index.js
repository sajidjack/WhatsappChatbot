require('dotenv').config();
const express = require('express');
const { handleWebhook, verifyWebhook, verifySignature } = require('./webhook');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({
  verify: (req, _res, buf) => { req.rawBody = buf; },
}));

app.get('/webhook', verifyWebhook);
app.post('/webhook', verifySignature, handleWebhook);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`WhatsApp chatbot server running on port ${PORT}`);
});
