import 'dotenv/config';
import mongoose from 'mongoose';
import Book from './models/Book.js';
import { catalog } from './data/catalog.js';

await mongoose.connect(process.env.MONGO_URI);
let added = 0, updated = 0;
for (const item of catalog) {
  const existing = await Book.findOne({ title: item.title });
  if (existing) {
    existing.isbn = item.isbn; // so covers can load
    await existing.save();
    updated++;
  } else {
    await Book.create({ ...item, availableCopies: item.totalCopies });
    added++;
  }
}
console.log(`Done. Added ${added} new books, updated ISBN on ${updated} existing books.`);
await mongoose.disconnect();