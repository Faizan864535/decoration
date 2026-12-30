import { db } from '../lib/db.js';

export default async function handler(req, res) {
  try {
    const sql = await db();
    const [row] = await sql`SELECT img FROM products WHERE id = ${Number(req.query.id) || 0}`;
    if (!row?.img.startsWith('data:')) return res.status(404).end();
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.status(200).send(Buffer.from(row.img.split(',')[1], 'base64'));
  } catch (e) {
    console.error(e);
    res.status(500).end();
  }
}
