import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Book from './models/Book.js';
import IssueRecord from './models/IssueRecord.js';
import { catalog } from './data/catalog.js';

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Book.deleteMany(), IssueRecord.deleteMany()]);

const [admin, lib, s1, s2] = await User.create([
  { name: 'Admin', email: 'admin@campus.edu', password: 'admin123', role: 'admin' },
  { name: 'Librarian', email: 'librarian@campus.edu', password: 'lib12345', role: 'librarian' },
  { name: 'Ojaswi Pandey', email: 'student@campus.edu', password: 'student123', role: 'student' },
  { name: 'Riya Sharma', email: 'riya@campus.edu', password: 'student123', role: 'student' },
]);

const books = await Book.create(catalog.map((c) => ({ ...c, availableCopies: c.totalCopies })));
const hp = books[10];

const day = 864e5, now = Date.now(), d = (n) => new Date(now + n * day);
await IssueRecord.create([
  { book: books[0]._id, student: s1._id, issuedBy: lib._id, issueDate: d(-20), dueDate: d(-6), status: 'issued' },
  { book: books[6]._id, student: s1._id, issuedBy: lib._id, issueDate: d(-3), dueDate: d(11), status: 'issued' },
  { book: books[0]._id, student: s2._id, issuedBy: lib._id, issueDate: d(-40), dueDate: d(-26), returnDate: d(-24), lateFee: 4, status: 'returned' },
  { book: books[3]._id, student: s2._id, issuedBy: lib._id, issueDate: d(-30), dueDate: d(-16), returnDate: d(-17), lateFee: 0, status: 'returned' },
  { book: books[0]._id, student: s1._id, issuedBy: lib._id, issueDate: d(-60), dueDate: d(-46), returnDate: d(-47), lateFee: 0, status: 'returned' },
  { book: books[3]._id, student: s1._id, issuedBy: lib._id, issueDate: d(-50), dueDate: d(-36), returnDate: d(-35), lateFee: 0, status: 'returned' },
  { book: books[9]._id, student: s2._id, issuedBy: lib._id, issueDate: d(-12), dueDate: d(2), status: 'issued' },
  // a few Harry Potter loans so it shows up in the reports
  { book: hp._id, student: s1._id, issuedBy: lib._id, issueDate: d(-35), dueDate: d(-21), returnDate: d(-22), lateFee: 0, status: 'returned' },
  { book: hp._id, student: s2._id, issuedBy: lib._id, issueDate: d(-25), dueDate: d(-11), returnDate: d(-12), lateFee: 0, status: 'returned' },
  { book: hp._id, student: s2._id, issuedBy: lib._id, issueDate: d(-9), dueDate: d(5), status: 'issued' },
  { book: books[11]._id, student: s1._id, issuedBy: lib._id, issueDate: d(-8), dueDate: d(6), status: 'issued' },
]);
// Keep stock consistent with the active issues above
for (const i of [0, 6, 9, 10, 11]) await Book.findByIdAndUpdate(books[i]._id, { $inc: { availableCopies: -1 } });

// demo wishlist for the student account
await User.findByIdAndUpdate(s1._id, { wishlist: [books[12]._id, books[4]._id] });

console.log('Seeded. Logins:\n  admin@campus.edu / admin123\n  librarian@campus.edu / lib12345\n  student@campus.edu / student123');
await mongoose.disconnect();