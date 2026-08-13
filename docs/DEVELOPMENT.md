# Cansy — Local Development

## Prerequisites

- Node.js 20+
- [Supabase](https://supabase.com/dashboard/project/fqelupbpqzbwfhlpadpm) project (PostgreSQL)
- iOS Simulator / Android Emulator / Expo Go

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Environment
cp .env.example .env
cp .env apps/api/.env

# Fill in .env from Supabase Dashboard:
# - Settings → Database → Database password
# - Settings → Database → Connect → pooler URI (region: ap-south-1 / Mumbai)
# - Settings → API → publishable key → SUPABASE_PUBLISHABLE_KEY + EXPO_PUBLIC_*
# - Settings → API → service_role → SUPABASE_SERVICE_ROLE_KEY (backend only)
# - JWT_SECRET: openssl rand -base64 32

# 3. Run migrations (against Supabase)
npm run db:migrate

# 4. Start API (terminal 1)
npm run dev:api

# 5. Start mobile (terminal 2) — iOS Simulator için localhost kullanır (reload için önemli)
npm run dev:mobile
# veya cache temiz: npm run dev:mobile:clear
# fiziksel cihaz (QR): npm run dev:mobile:lan
```

## Mobile reload sorunları

**Belirti:** Terminalde `r` veya “Reloading apps” görünüyor ama simülatörde hiçbir şey değişmiyor.

**Neden:** Metro bazen LAN IP (`exp://192.168.x.x`) ile açılır; iOS Simulator’da Fast Refresh / reload bu yüzden kopabilir.

**Çözüm:**

1. Metro’yu durdur (`Ctrl+C`)
2. `npm run dev:mobile:clear` çalıştır (varsayılan: `--localhost`)
3. QR’da `exp://127.0.0.1:8081` veya `localhost` görmelisin — `192.168.x.x` değil
4. Simülatörde **Cmd+R** ile de reload dene
5. Hâlâ olmazsa: Expo Go’yu simülatörde kapat → terminalde `i` ile yeniden aç

**Yanlış komut:** `expo start clear` — geçersiz. Doğrusu: `expo start --clear` veya `npm run dev:mobile:clear`.

**Monorepo paketleri** (`@cansy/domain` vb.) değiştiyse önce `npm run build -w @cansy/domain` — `dev:mobile` bunu otomatik yapar.

## Supabase connection notes

- **Region:** `ap-south-1` (Mumbai) — use `aws-0-ap-south-1.pooler.supabase.com`
- **DATABASE_URL** — transaction pooler port `6543` (`?pgbouncer=true`)
- **DIRECT_URL** — session pooler port `5432` (Prisma migrations)
- Direct host `db.*.supabase.co` is IPv6-only; pooler works on IPv4 networks
- We use **our own Fastify auth**, not Supabase Auth
- Supabase is the **PostgreSQL host** (+ optional storage later)

## Optional: local PostgreSQL (offline dev)

```bash
npm run db:up   # docker compose postgres
# Use local DATABASE_URL / DIRECT_URL from .env.example comments
```

## Tests

```bash
npm test
npm run test:packages
npm run test:api
```

## Project Structure

See [AGENTS.md](../AGENTS.md) and [02-ARCHITECTURE.md](02-ARCHITECTURE.md).
