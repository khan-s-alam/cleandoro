# Blog CMS Setup & Deployment Guide (Local + Server)

CleanDoro uses a **React + Vite frontend** paired with a **Node.js + Express API** and **MySQL database** for the blog and admin panel.

Because browsers cannot connect directly to MySQL, **both** the React app and the Express API are required:
- **React frontend** (served by Vite locally, or built into `dist/` in production)
- **Express API** (`server/index.js`, connects to MySQL, handles admin login/JWT, uploads, and blog CRUD)

---

## 1. Local Development Setup

### Prerequisites
- **Node.js** 20.19+ or 22.12+
- **MySQL** running locally (e.g., XAMPP MySQL on port `3306`)

### Step-by-step

1. **Install dependencies** (once):
   ```powershell
   npm install
   ```

2. **Create `.env`** from `.env.example` (if not already present):
   ```powershell
   Copy-Item .env.example .env
   ```
   Update the values in `.env`:
   ```env
   API_PORT=3001
   CLIENT_ORIGIN=http://localhost:5173
   NODE_ENV=development

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=cleandoro_blog

   JWT_SECRET=replace-with-a-long-random-secret
   JWT_EXPIRES_IN=7d

   ADMIN_NAME=CleanDoro Admin
   ADMIN_EMAIL=admin@cleandoro.com
   ADMIN_PASSWORD=ChangeMe123!

   UPLOAD_DIR=uploads/blog
   ```

3. **Initialize MySQL & import static blog posts** (once):
   ```powershell
   npm run db:setup
   ```
   This creates the `cleandoro_blog` database, all 4 tables (`admins`, `blog_categories`, `blog_subcategories`, `blog_posts`), the initial admin account, and imports the 6 existing Markdown blog posts from `src/content/blog/*.md`.

   *(Safe to re-run — `npm run db:seed` skips records that already exist.)*

4. **Start both servers together**:
   ```powershell
   npm run dev:all
   ```
   Or run them in two separate terminals:
   ```powershell
   # Terminal 1 – Express API (:3001)
   npm run dev:api

   # Terminal 2 – React/Vite frontend (:5173)
   npm run dev
   ```

### Local URLs
| Service | URL |
| --- | --- |
| Website | http://localhost:5173 |
| Public Blog | http://localhost:5173/blog |
| Admin Login | http://localhost:5173/admin/login |
| API Health Check | http://localhost:3001/api/health |

> **Default admin credentials** come from `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

---

## 2. NPM Scripts Reference

| Command | Purpose |
| --- | --- |
| `npm run dev:all` | Starts both Express API (`:3001`) and Vite frontend (`:5173`) |
| `npm run dev` | Starts React/Vite frontend only (will return `502` on `/api/*` if API is stopped) |
| `npm run dev:api` | Starts Express API server with auto-reload (`node --watch`) |
| `npm run db:init` | Creates database (if missing) and applies `server/db/schema.sql` |
| `npm run db:seed` | Seeds initial admin user and imports `src/content/blog/*.md` (idempotent) |
| `npm run db:setup` | Runs `db:init` followed by `db:seed` |
| `npm run build` | Builds frontend into `dist/` (client + SSR + prerender) |
| `npm run validate` | Validates JSON content files and static blog Markdown files |

---

## 3. Production / Server Deployment

> **Important:** Because the blog and admin panel use a live **Node.js + MySQL** backend, your server must support Node.js and MySQL. Static-only shared hosting cannot run `server/index.js`.

### Option A: VPS / Ubuntu Server (Recommended: Nginx + PM2 + MySQL)

1. **Install runtime on server:** Node.js 20+, MySQL 8+, Nginx, and PM2 (`npm install -g pm2`).

2. **Upload / clone the project** (e.g., to `/var/www/cleandoro`), then install packages and build the frontend:
   ```bash
   cd /var/www/cleandoro
   npm ci
   npm run build
   ```

3. **Create production `.env`** on the server:
   ```env
   API_PORT=3001
   CLIENT_ORIGIN=https://www.cleandoro.com
   NODE_ENV=production

   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=your_db_user
   DB_PASSWORD=your_strong_db_password
   DB_NAME=cleandoro_blog

   JWT_SECRET=generate-a-64-char-random-secret
   JWT_EXPIRES_IN=7d

   ADMIN_NAME=CleanDoro Admin
   ADMIN_EMAIL=admin@yourdomain.com
   ADMIN_PASSWORD=UseAStrongPasswordHere!

   UPLOAD_DIR=uploads/blog
   ```

4. **Initialize & seed MySQL:**
   ```bash
   npm run db:setup
   ```

5. **Start the Express API with PM2** (keeps it running across crashes and reboots):
   ```bash
   pm2 start server/index.js --name cleandoro-api
   pm2 save
   pm2 startup
   ```

6. **Configure Nginx** to serve `dist/` and proxy `/api/` and `/uploads/` to the Express API:
   ```nginx
   server {
       listen 80;
       server_name www.cleandoro.com cleandoro.com;

       root /var/www/cleandoro/dist;
       index index.html;

       client_max_body_size 10M;

       # Proxy API requests to Node/Express
       location /api/ {
           proxy_pass http://127.0.0.1:3001;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }

       # Serve uploaded blog images via Express
       location /uploads/ {
           proxy_pass http://127.0.0.1:3001;
           proxy_set_header Host $host;
       }

       # SPA fallback for /admin/* and dynamic /blog/:slug routes
       location / {
           try_files $uri $uri/index.html /index.html;
       }
   }
   ```
   Then enable HTTPS (e.g., `certbot --nginx -d cleandoro.com -d www.cleandoro.com`).

### Option B: Managed Node.js Hosting (Hostinger Node.js / Railway / Render)
1. Provision a MySQL database and copy its credentials into environment variables.
2. Set `NODE_ENV=production`, `CLIENT_ORIGIN=https://your-domain.com`, `JWT_SECRET`, and `ADMIN_*` env vars.
3. Build command: `npm install && npm run build`
4. Start command: `node server/index.js`
5. Run `npm run db:setup` once (via shell/console) to create tables and seed the admin + blog posts.
6. Ensure `uploads/blog/` uses persistent storage (or switch uploads to cloud storage like Cloudinary/S3 if your host has an ephemeral filesystem).

### Option C: Separate Frontend & Backend Domains
If the React frontend (`dist/`) and Express API run on **different** domains/subdomains:
- Set `VITE_API_BASE_URL=https://api.yourdomain.com` before running `npm run build`.
- Set `CLIENT_ORIGIN=https://www.yourdomain.com` in the API server's `.env`.
- Ensure both use **HTTPS** so auth cookies work reliably.

---

## 4. Production Security Checklist

- [ ] Replace `JWT_SECRET` in `.env` with a strong random string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
- [ ] Replace `ADMIN_PASSWORD` before running `npm run db:seed` on production.
- [ ] Set `NODE_ENV=production` (enables `Secure` cookies over HTTPS).
- [ ] Use a dedicated MySQL user with privileges only on `cleandoro_blog` (not `root` with empty password).
- [ ] Never commit `.env` or `uploads/` to Git.
- [ ] Set up regular backups for **both** the MySQL database (`mysqldump`) and the `uploads/blog/` directory.

---

## 5. Troubleshooting

| Issue | Cause & Fix |
| --- | --- |
| `502` / `ECONNREFUSED` on `/api/*` | Express API is not running on port `3001`. Run `npm run dev:all` (or `npm run dev:api` in a second terminal). |
| `db: "disconnected"` on `/api/health` | MySQL is stopped or `.env` credentials are wrong. Start MySQL (e.g., in XAMPP) and check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`. |
| Cannot stay logged in on production | Make sure `NODE_ENV=production` is only used over **HTTPS**, and `CLIENT_ORIGIN` matches your exact frontend URL. |
| Uploaded image returns 404 | Confirm `/uploads/` is proxied to Express in Nginx and `UPLOAD_DIR` matches across restarts. |

