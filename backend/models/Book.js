import mongoose from 'mongoose';

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    isbn: { type: String, trim: true },
    coverUrl: { type: String, trim: true }, // optional; otherwise Open Library cover by ISBN
    totalCopies: { type: Number, required: true, min: 1, default: 1 },
    availableCopies: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Book', bookSchema);