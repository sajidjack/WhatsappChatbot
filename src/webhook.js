const { sendMessage, extractMessage } = require('./whatsapp');
const { getReply, clearHistory } = require('./claude');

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

module.exports = { verifyWebhook, handleWebhook };
