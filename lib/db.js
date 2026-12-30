import { neon } from '@neondatabase/serverless';
const SEED = [
 {
  "id": 1,
  "name": "Our Sweet Home 3D Wall Clock",
  "cat": "Wall Clocks",
  "price": 3500,
  "desc": "Black 3D wall clock with the words Our Sweet Home, flying birds and butterflies. A warm statement piece for living rooms and bedrooms.",
  "alt": "Black Our Sweet Home wall clock with birds and butterflies on a cream wall",
  "img": "images/our-sweet-home-wall-clock.jpg"
 },
 {
  "id": 2,
  "name": "Gold Mirror Border Wall Stickers",
  "cat": "Mirrors",
  "price": 1800,
  "desc": "Gold mirror-finish stickers with a spiral pattern. Stick them in a line to make a decorative border along walls, doors or ceilings.",
  "alt": "Gold mirror-finish border stickers with a spiral pattern stuck in a line on a white wall",
  "img": "images/gold-mirror-border-wall-stickers.jpg"
 },
 {
  "id": 3,
  "name": "Triple Wall Mirror Set with Shelves",
  "cat": "Mirrors",
  "price": 14500,
  "desc": "Set of three tall wall mirrors in dark wood frames with carved lattice panels and a small shelf on each. Mirror and display shelf in one.",
  "alt": "Three tall wooden-frame wall mirrors with carved panels and small shelves holding a vase and plants",
  "img": "images/triple-wall-mirror-shelf-set.jpg"
 },
 {
  "id": 4,
  "name": "Urdu Calligraphy Wall Art",
  "cat": "Wall Art",
  "price": 6500,
  "desc": "Black wall art with Urdu calligraphy and translation panels. Looks sharp above a sofa or in a prayer or reading corner.",
  "alt": "Black Urdu calligraphy wall art above a grey sofa in a living room",
  "img": "images/urdu-calligraphy-wall-art.jpg"
 },
 {
  "id": 5,
  "name": "Gold Moroccan Mirror Wall Set",
  "cat": "Mirrors",
  "price": 4200,
  "desc": "Gold mirror tiles in a Moroccan lantern shape. Arrange them into a large pattern that reflects the room and adds light.",
  "alt": "Gold Moroccan-pattern mirror tiles arranged in a large hexagon shape on a light wall",
  "img": "images/gold-moroccan-mirror-wall-set.jpg"
 }
];
let ready;
export async function db() {
  const sql = neon(process.env.DATABASE_URL);
  ready ||= setup(sql).catch(e => { ready = null; throw e; });
  await ready;
  return sql;
}
async function setup(sql) {
  const [{ t }] = await sql`SELECT to_regclass('products') AS t`;
  if (t) return; // already created: never re-add deleted products
  await sql`CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY, name TEXT NOT NULL, cat TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0), descr TEXT NOT NULL DEFAULT '',
    alt TEXT NOT NULL DEFAULT '', img TEXT NOT NULL, updated TIMESTAMPTZ NOT NULL DEFAULT now())`;
  for (const p of SEED)
    await sql`INSERT INTO products (id,name,cat,price,descr,alt,img)
      VALUES (${p.id},${p.name},${p.cat},${p.price},${p.desc},${p.alt},${p.img}) ON CONFLICT (id) DO NOTHING`;
  await sql`SELECT setval(pg_get_serial_sequence('products','id'), (SELECT max(id) FROM products))`;
}
