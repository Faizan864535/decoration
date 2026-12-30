import crypto from 'node:crypto';
const hmac = v => crypto.createHmac('sha256', process.env.ADMIN_PASSWORD).update(v).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(Buffer.from(hmac(a)), Buffer.from(hmac(b)));

export const checkPassword = p => !!process.env.ADMIN_PASSWORD && same(String(p), process.env.ADMIN_PASSWORD);
export function makeCookie(maxAge = 8 * 3600) {
  const exp = Date.now() + maxAge * 1000;
  const value = maxAge ? `${exp}.${hmac(String(exp))}` : '';
  return `dh_admin=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
}
export function isAdmin(req) {
  const m = /(?:^|;\s*)dh_admin=(\d+)\.([a-f0-9]+)/.exec(req.headers.cookie || '');
  return !!process.env.ADMIN_PASSWORD && !!m && Number(m[1]) > Date.now() && same(m[2], hmac(m[1]));
}
