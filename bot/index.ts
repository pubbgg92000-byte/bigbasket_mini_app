import { Markup, Telegraf } from 'telegraf';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const token = process.env.BOT_TOKEN;
const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:4000';
const miniAppUrl = process.env.MINI_APP_URL ?? process.env.FRONTEND_URL ?? 'http://localhost:5173';

if (!token) throw new Error('BOT_TOKEN is required');

type LoginState = { step: 'phone' | 'otp'; phone?: string };
const userState = new Map<number, LoginState>();
const bot = new Telegraf(token);

bot.start((ctx) => ctx.reply('Welcome to BigBasket Mini App. Send /login to start.'));

bot.command('login', (ctx) => {
  userState.set(ctx.from.id, { step: 'phone' });
  return ctx.reply('Please enter your phone number with +91.');
});

bot.on('text', async (ctx) => {
  const userId = ctx.from.id;
  const text = ctx.message.text.trim();
  const state = userState.get(userId);
  if (!state) return;

  if (state.step === 'phone') {
    if (!/^\+91\d{10}$/.test(text)) return ctx.reply('Please enter a valid number like +919876543210.');
    try {
      await axios.post(backendUrl + '/auth/phone', { phone: text });
      userState.set(userId, { step: 'otp', phone: text });
      return ctx.reply('Please enter the OTP. Use 123456 in the mock flow.');
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message ?? error.message : 'Unable to start login';
      return ctx.reply('Login could not start: ' + message);
    }
  }

  if (state.step === 'otp' && state.phone) {
    try {
      const res = await axios.post<{ token: string }>(backendUrl + '/auth/otp', {
        phone: state.phone,
        otp: text,
        telegramUserId: String(userId)
      });
      userState.delete(userId);
      const url = miniAppUrl + '?token=' + encodeURIComponent(res.data.token);
      return ctx.reply('Login successful. Open the Mini App.', Markup.inlineKeyboard([Markup.button.webApp('Open BigBasket Mini App', url)]));
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message ?? error.message : 'Login failed';
      return ctx.reply('Login failed: ' + message);
    }
  }
});

bot.launch();
console.log('Bot started');
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));

