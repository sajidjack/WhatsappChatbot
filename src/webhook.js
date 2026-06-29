const crypto = require('crypto');
const { sendMessage, extractMessage } = require('./whatsapp');
const { getReply, clearHistory } = require('./claude');

function verifySignature(req, res, next) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return next();

  const signature = req.headers['x-hub-signature-256'];
  if (!signature) return res.sendStatus(403);

  const expected = `sha256=${crypto.createHmac('sha256', secret).update(req.rawBody).digest('hex')}`;

  try {
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return res.sendStatus(403);
    }
  } catch {
    return res.sendStatus(403);
  }

  next();
}

function verifyWebhook(req, res) {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WEBHOOK_VERIFY_TOKEN) {
    console.log('Webhook verified');
    return res.status(200).send(challenge);
  }

  res.sendStatus(403);
}

async function handleWebhook(req, res) {
  // Acknowledge immediately so Meta doesn't retry
  res.sendStatus(200);

  const message = extractMessage(req.body);
  if (!message) return;

  const { from, text, contactName } = message;
  console.log(`Message from ${contactName} (${from}): ${text}`);

  try {
    if (text.trim().toLowerCase() === '/reset') {
      clearHistory(from);
      await sendMessage(from, 'Conversation history cleared. How can I help you?');
      return;
    }

    const reply = await getReply(from, text);
    await sendMessage(from, reply);
  } catch (err) {
    console.error('Error handling message:', err.message);
    await sendMessage(from, 'Sorry, something went wrong. Please try again.').catch(() => {});
  }
}

module.exports = { verifySignature, verifyWebhook, handleWebhook };
