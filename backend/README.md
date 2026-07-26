# Book Tracker Backend — Quick Setup

## 1. Install
```
cd backend
npm install
```

## 2. Configure env
```
cp .env.example .env
```
Fill in `DATABASE_URL` with your MongoDB Atlas connection string (must be a **replica set** — Prisma requires this for Mongo), and set a `JWT_SECRET`.

## 3. Push schema + generate client
```
npx prisma generate
npx prisma db push
```

## 4. Seed the database (Faker)
```
npm run seed
```
Creates 5 users (all password: `password123`) with 5–12 random books each.

## 5. Run the server
```
npm run dev
```
Server runs on `http://localhost:4000`.

---

## Endpoints

### Auth
| Method | Route | Body | Notes |
|---|---|---|---|
| POST | `/auth/signup` | `{ email, password, name? }` | sets `token` httpOnly cookie |
| POST | `/auth/signin` | `{ email, password }` | sets `token` httpOnly cookie |
| POST | `/auth/signout` | — | clears cookie |

### Books (all require signed-in cookie)
| Method | Route | Notes |
|---|---|---|
| GET | `/books` | all of your books |
| GET | `/books?status=READING` | filter by `TO_READ`, `READING`, or `FINISHED` |
| GET | `/books/:id` | single book |
| POST | `/books` | `{ title, author, genre, status? }` |
| PATCH | `/books/:id` | any subset of `{ title, author, genre, status }` |
| DELETE | `/books/:id` | — |

## Testing auth flow with curl
```bash
# signup (saves cookie to jar.txt)
curl -c jar.txt -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"pass1234","name":"Test User"}'

# create a book using that cookie
curl -b jar.txt -X POST http://localhost:4000/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Dune","author":"Frank Herbert","genre":"Sci-Fi","status":"READING"}'

# filter
curl -b jar.txt "http://localhost:4000/books?status=READING"

# signout
curl -b jar.txt -X POST http://localhost:4000/auth/signout
```

## Notes
- Auth uses a JWT stored in an **httpOnly cookie** — no need for Authorization headers, the browser handles it automatically once `credentials: true`/`include` is set on the frontend fetch calls.
- If a frontend is on a different origin, make sure `CLIENT_URL` in `.env` matches it exactly (CORS + cookies require this).
