# CampusLibrary: Library Management System

A MERN-stack library system where **librarians manage books** and **students borrow and return them**. Admins manage users and roles.

## Features

**Everyone**
- JWT login and signup (passwords hashed with bcrypt); role-based access on every API route
- Browse books as a cover grid, with search by title, author or category, a category filter, and pagination
- Book detail popup with cover, ISBN and live copies-on-shelf
- Real cover images loaded from Open Library by ISBN, with a generated cover when none exists

**Students**
- Borrow and return books themselves; stock updates automatically
- Due dates, a limit of 3 books at a time, and no duplicate copies of the same book
- Renew a book once for 7 days (not allowed once overdue)
- Late-fee calculation on return (₹2 per late day)
- Dashboard (My books): borrowed now, overdue count, fee building up, unpaid fees, full history with paid/unpaid status
- Wishlist: tap the heart on any book to save it, and see on the Wishlist page which saved books are available to borrow right now

**Librarians**
- Book CRUD (add, edit, delete, change copy counts and cover URL)
- Issue a book to a student by email and return books for any student
- Collect late fees: a "Late fees to collect" list with a Mark paid button
- Reports built with MongoDB aggregation:
  - most-borrowed books, borrowing by category, books issued per month (bar chart)
  - overdue list with days late and fee so far
  - summary stats: titles, copies on shelf, out now, overdue, members, fees collected and pending
- Overdue email reminders: a daily job, plus a Send reminders button on the Reports page

**Admins**
- Everything a librarian can do
- Users page: create librarian, admin or student accounts, change roles, delete users
- Public signup only creates students, so staff accounts exist only if an admin makes them

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Node.js, Express, Mongoose, dotenv, bcrypt, jsonwebtoken |
| Backend extras | cors, express-async-errors, nodemailer, node-cron |
| Frontend | React 18, react-router-dom, Fetch API, Context API (auth and toasts), Vite |
| Database | MongoDB with three main collections: **User**, **Book**, **IssueRecord** |

## Setup

Needs Node 18+ and MongoDB (local, or an Atlas connection string).

```bash
# Terminal 1: backend
cd backend
npm install
cp .env.example .env        # then edit MONGO_URI / JWT_SECRET if needed
npm run seed                # demo users, books, loans (wipes the database)
npm run dev                 # http://localhost:5000

# Terminal 2: frontend
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

To add the Harry Potter books and ISBNs to an existing database without wiping it, run `npm run add-books` in `backend/`.

### Demo logins (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@campus.edu | admin123 |
| Librarian | librarian@campus.edu | lib12345 |
| Student | student@campus.edu | student123 |

The login page also has one-click demo buttons.

## Configuration (`backend/.env`)

| Variable | Default | Meaning |
|---|---|---|
| PORT | 5000 | API port |
| MONGO_URI | mongodb://127.0.0.1:27017/campuslibrary | Database |
| JWT_SECRET | none, required | Secret for signing tokens |
| JWT_EXPIRES | 7d | Token lifetime |
| LOAN_DAYS | 14 | Loan period |
| FEE_PER_DAY | 2 | Late fee in ₹ per day, rounded up |
| MAX_ACTIVE_ISSUES | 3 | Books a student can hold at once |
| RENEW_DAYS / MAX_RENEWALS | 7 / 1 | Renewal length and limit |
| REMINDER_CRON | 0 9 * * * | When the overdue email job runs (daily 9:00) |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM | empty | Email settings (optional) |

### Overdue emails
One email per student lists all their overdue books and fees so far, and the same book isn't emailed twice within about 20 hours. **With no SMTP settings, nothing breaks: the email is printed in the backend terminal instead.** For Gmail, set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, your address as `SMTP_USER`, and an **app password** (needs 2-step verification) as `SMTP_PASS`.

### Book covers
The browser requests covers from `covers.openlibrary.org` using the book's ISBN. If a cover isn't found, a colour-coded generated cover is shown. Staff can paste any image link in the **Cover image URL** field when editing a book.

## How the main rules work
- **Issue:** the stock decrement is atomic (`findOneAndUpdate` with `availableCopies > 0`), so two people can't take the last copy at once.
- **Return:** closes the record, saves `returnDate` and `lateFee = days late × FEE_PER_DAY`, and adds the copy back to stock.
- **Renew:** pushes the due date forward; blocked when overdue or at the renewal limit.
- **Fees:** unpaid until a librarian marks them paid; the student dashboard and the reports split collected from pending.

## API

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | /api/auth/register, /api/auth/login | public | Signup (student) and login |
| GET | /api/auth/me | any | Current user |
| GET | /api/books?search=&category=&page=&limit= | any | Search and pagination |
| GET | /api/books/categories, /api/books/:id | any | Categories, one book |
| POST, PUT, DELETE | /api/books, /api/books/:id | librarian, admin | Book CRUD |
| POST | /api/issues/borrow | student | Borrow `{bookId}` |
| POST | /api/issues | librarian, admin | Issue `{studentEmail, bookId}` |
| POST | /api/issues/:id/return | student (own), staff | Return, late fee, stock +1 |
| POST | /api/issues/:id/renew | student (own), staff | Extend due date |
| POST | /api/issues/:id/pay | librarian, admin | Mark a late fee paid |
| GET | /api/issues/my | student | Own records with dues |
| GET | /api/issues?status=&unpaid=1 | librarian, admin | All records, unpaid fees |
| GET | /api/wishlist | student | Saved books |
| POST, DELETE | /api/wishlist/:bookId | student | Save or remove a book |
| GET | /api/reports/summary, /most-borrowed, /by-category, /monthly, /overdue | librarian, admin | Reports (aggregation) |
| POST | /api/reports/send-reminders | librarian, admin | Send overdue emails now |
| GET, POST, PATCH, DELETE | /api/users[/:id[/role]] | admin | User management |

## Project structure
```
backend/
  server.js  seed.js  addBooks.js
  config/db.js
  data/catalog.js                 book list (incl. Harry Potter) used by seed and add-books
  jobs/overdueMailer.js           daily reminder job
  middleware/auth.js              JWT + role checks
  models/                         User, Book, IssueRecord
  routes/                         auth, books, issues, reports, users, wishlist
  utils/                          fee.js, mailer.js
frontend/src/
  App.jsx  api.js  main.jsx  styles.css
  components/                     BookCover, BookModal
  context/                        AuthContext, Toast
  pages/                          Login, Books, Wishlist, MyBooks, IssueReturn, Reports, Users
```

## Spec checklist
- Roles librarian, student and admin: done
- Book CRUD with search by title, author and category, plus pagination: done
- Issue and return with due date, stock updated automatically: done
- Late-fee calculation on return: done
- Student dashboard with issued books and dues: done
- Librarian reports with aggregation (most-borrowed books, overdue list): done
- Collections User, Book, IssueRecord: done

## Deployment (free tier)

1. **Database:** MongoDB Atlas free (M0) cluster. Create a database user, allow network access from anywhere (`0.0.0.0/0`), and copy the connection string with `/campuslibrary` as the database name.
2. **Backend:** Render, New Web Service from the GitHub repo. Root directory `backend`, build command `npm install`, start command `npm start`, health check path `/api/health`. Environment variables: `MONGO_URI`, `JWT_SECRET` (a long random string), and optionally the others from the table above.
3. **Seed once:** run `npm run seed` locally with `MONGO_URI` pointing at Atlas to load the demo data.
4. **Frontend:** Vercel, import the same repo. Root directory `frontend`, framework Vite. Environment variable `VITE_API_URL` set to the Render URL (no trailing slash). `frontend/vercel.json` makes page refreshes work with React Router.

Notes: free Render services sleep after inactivity, so the first request can take up to a minute and the daily reminder job only runs while the service is awake (the Send reminders button always works). Free hosting may block outbound SMTP, in which case reminders are printed in the server logs.