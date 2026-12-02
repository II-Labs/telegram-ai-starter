const { TELEGRAM_BOT_TOKEN, GROQ_API_KEY, TELEGRAM_CHAT_ID, IILABS_BASE_URL } = process.env
if (!TELEGRAM_BOT_TOKEN || !GROQ_API_KEY || !/^\d+$/.test(TELEGRAM_CHAT_ID ?? '') || !IILABS_BASE_URL) {
  throw new Error('Set TELEGRAM_BOT_TOKEN, GROQ_API_KEY, TELEGRAM_CHAT_ID and IILABS_BASE_URL in .env.')
}
const telegram = 'https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/'
const api = new URL('/api/ai/chat', IILABS_BASE_URL)

async function telegramCall(method, body) {
  const response = await fetch(telegram + method, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(35_000),
  }).catch(() => { throw new Error('Telegram did not respond.') })
  if (!response.ok) throw new Error('Telegram returned HTTP ' + response.status)
  const data = await response.json()
  if (!data.ok) throw new Error('Telegram rejected the request.')
  return data.result
}

async function reply(message) {
  let answer = 'The API did not answer. Check your key or try again shortly.'
  try {
    const response = await fetch(api, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(65_000),
      headers: { 'Content-Type': 'application/json', 'X-Provider-Key': GROQ_API_KEY },
      body: JSON.stringify({ provider: 'groq', messages: [{ role: 'user', content: message.text.slice(0, 4000) }] }),
    })
    if (response.ok) answer = (await response.json()).text
  } catch { /* Send a short error instead of leaking credentials. */ }
  await telegramCall('sendMessage', {
    chat_id: message.chat.id,
    text: answer.slice(0, 3000) + '\n\nPowered by II Labs API\n' + new URL('/api-reference', api).href,
  })
}

let offset
for (;;) {
  try {
    const updates = await telegramCall('getUpdates', { timeout: 25, allowed_updates: ['message'], offset })
    for (const update of updates) {
      offset = update.update_id + 1
      const message = update.message
      if (message?.chat?.type === 'private' && String(message.chat.id) === TELEGRAM_CHAT_ID && message.text) {
        await reply(message)
      }
    }
  } catch (error) {
    console.error(error.message)
    await new Promise(resolve => setTimeout(resolve, 3000))
  }
}
