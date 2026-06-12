const axios = require('axios');

const BASE_URL = 'https://graph.facebook.com/v19.0';

async function sendMessage(to, text) {
  const { WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN } = process.env;

  await axios.post(
    `${BASE_URL}/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { body: text },
    },
    {
      headers: {
        Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
    }
  );
}

function extractMessage(body) {
  const entry = body?.entry?.[0];
  const change = entry?.changes?.[0];
  const value = change?.value;
  const message = value?.messages?.[0];

  if (!message || message.type !== 'text') return null;

  return {
    from: message.from,
    text: message.text.body,
    messageId: message.id,
    contactName: value.contacts?.[0]?.profile?.name ?? 'User',
  };
}

module.exports = { sendMessage, extractMessage };
