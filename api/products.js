import { db } from '../lib/db.js';
import { isAdmin } from '../lib/auth.js';

export default async function handler(req, res) {
  try {
    if (!['GET', 'POST', 'PUT', 'DELETE'].includes(req.method)) return res.status(405).end();
    if (req.method !== 'GET' && !isAdmin(req)) return res.status(401).json({ error: 'Please log in again.' });
    const sql = await db();
    const id = Number(req.query.id) || 0;

    if (req.method === 'GET') {
      const rows = await sql`SELECT id, name, cat, price, descr AS "desc", alt,
        CASE WHEN img LIKE 'data:%' THEN '/api/image?id=' || id || '&v=' || floor(extract(epoch FROM updated))
        ELSE img END AS img FROM products ORDER BY id`;
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(rows);
    }
    if (req.method === 'DELETE') {
      await sql`DELETE FROM products WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    }

    const b = req.body || {};
    const name = String(b.name || '').trim().slice(0, 120);
    const cat = String(b.cat || '').trim().slice(0, 60);
    const desc = String(b.desc || '').trim().slice(0, 600);
    const price = Number(b.price);
    const img = b.img ? String(b.img) : null;
    if (!name || !cat || !Number.isInteger(price) || price < 0 || price > 2000000000)
      return res.status(400).json({ error: 'Enter a name, category and whole-number price.' });
    if (img && (!/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(img) || img.length > 1500000))
      return res.status(400).json({ error: 'That photo is invalid or too large.' });

    if (req.method === 'POST') {
      if (!img) return res.status(400).json({ error: 'Choose a photo.' });
      await sql`INSERT INTO products (name,cat,price,descr,alt,img)
        VALUES (${name},${cat},${price},${desc},${name},${img})`;
    } else {
      await sql`UPDATE products SET name=${name}, cat=${cat}, price=${price}, descr=${desc},
        alt=${name}, img=COALESCE(${img}, img), updated=now() WHERE id=${id}`;
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Database error. Check the Vercel logs.' });
  }
}
