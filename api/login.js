import { checkPassword, makeCookie, isAdmin } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method === 'GET') return res.status(200).json({ admin: isAdmin(req) });
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', makeCookie(0));
    return res.status(200).json({ admin: false });
  }
  if (req.method !== 'POST') return res.status(405).end();
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in Vercel.' });
  if (!checkPassword(req.body?.password)) {
    await new Promise(r => setTimeout(r, 1000));
    return res.status(401).json({ error: 'Wrong password.' });
  }
  res.setHeader('Set-Cookie', makeCookie());
  res.status(200).json({ admin: true });
}
