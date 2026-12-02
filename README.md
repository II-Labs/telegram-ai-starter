# Build a Telegram AI bot with II Labs

Send your Telegram bot a message and it will send back Groq’s answer. This example runs on your computer. It handles messages from one private chat, so other Telegram users can’t use your key.

## Run it

1. Install Node.js 22 or newer and clone this repository.
2. Create a test bot with BotFather. Send it a message.
3. Find your chat ID in the bot’s getUpdates response. The ID is under `message.chat.id`.
4. Copy `.env.example` to `.env`. Add the bot token, chat ID and your Groq key.
5. Run `npm start` and send the bot a message.

Use a token without an active webhook. Telegram allows either polling or a webhook for each bot. Keep `.env` out of Git.

Iliya Soleimani made this starter with help from Codex.
