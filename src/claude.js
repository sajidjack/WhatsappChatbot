const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// In-memory conversation history keyed by WhatsApp phone number
const conversations = new Map();

const SYSTEM_PROMPT = `You are a helpful WhatsApp assistant. Keep your responses concise and conversational since they will be read on a mobile device. Use plain text only — no markdown, no asterisks, no bullet symbols.`;

async function getReply(phoneNumber, userMessage) {
  if (!conversations.has(phoneNumber)) {
    conversations.set(phoneNumber, []);
  }

  const history = conversations.get(phoneNumber);
  history.push({ role: 'user', content: userMessage });

  // Keep only the last 20 messages to avoid large context windows
  if (history.length > 20) {
    history.splice(0, history.length - 20);
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: history,
  });

  const reply = response.content[0].text;
  history.push({ role: 'assistant', content: reply });

  return reply;
}

function clearHistory(phoneNumber) {
  conversations.delete(phoneNumber);
}

module.exports = { getReply, clearHistory };
