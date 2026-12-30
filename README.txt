DEPLOY ON VERCEL
1. Upload this folder's contents to a GitHub repository, then import it in Vercel (Add New > Project).
2. In the project: Storage tab > create a Neon (Postgres) database and connect it. This adds DATABASE_URL.
3. Settings > Environment Variables: add ADMIN_PASSWORD (long, at least 16 characters).
4. Redeploy. The table is created on the first visit with your 5 products.
5. Open the site, press Admin, log in.
Changing ADMIN_PASSWORD (then redeploying) logs out all admin sessions.
