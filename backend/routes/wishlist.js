import { Router } from 'express';
import User from '../models/User.js';
import Book from '../models/Book.js';
import IssueRecord from '../models/IssueRecord.js';
import { protect, authorize } from '../middleware/auth.js';

const r = Router();
r.use(protect, authorize('student'));

// Saved books (with live availability, so students see when one is back on the shelf)
r.get('/', async (req, res) => {
  const [user, held] = await Promise.all([
    User.findById(req.user._id).populate('wishlist'),
    IssueRecord.find({ student: req.user._id, status: 'issued' }).distinct('book'),
  ]);
  const have = new Set(held.map(String));
  res.json(user.wishlist.map((b) => ({ ...b.toObject(), wished: true, borrowed: have.has(String(b._id)) })));
});

r.post('/:bookId', async (req, res) => {
  if (!(await Book.exists({ _id: req.params.bookId })))
    return res.status(404).json({ message: 'Book not found' });
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { wishlist: req.params.bookId } });
  res.json({ wished: true });
});

r.delete('/:bookId', async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { wishlist: req.params.bookId } });
  res.json({ wished: false });
});

export default r;