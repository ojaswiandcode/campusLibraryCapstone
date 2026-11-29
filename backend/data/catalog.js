// ISBNs are used to fetch cover images from Open Library in the browser.
const b = (title, author, category, isbn, totalCopies) => ({ title, author, category, isbn, totalCopies });

export const catalog = [
  // keep the first 10 in this order: seed.js refers to them by index
  b('Clean Code', 'Robert C. Martin', 'Programming', '9780132350884', 3),
  b('Introduction to Algorithms', 'Thomas H. Cormen', 'Computer Science', '9780262033848', 2),
  b('The Pragmatic Programmer', 'Andrew Hunt', 'Programming', '9780135957059', 2),
  b('Python for Data Analysis', 'Wes McKinney', 'Data Science', '9781491957660', 3),
  b('Hands-On Machine Learning', 'Aurelien Geron', 'Data Science', '9781492032649', 2),
  b('Designing Data-Intensive Applications', 'Martin Kleppmann', 'Computer Science', '9781449373320', 1),
  b('Eloquent JavaScript', 'Marijn Haverbeke', 'Programming', '9781593279509', 4),
  b('Wings of Fire', 'A.P.J. Abdul Kalam', 'Biography', '9788173711466', 3),
  b('The Discovery of India', 'Jawaharlal Nehru', 'History', '9780143031031', 2),
  b('Atomic Habits', 'James Clear', 'Self Help', '9780735211292', 3),
  // Harry Potter
  b("Harry Potter and the Philosopher's Stone", 'J.K. Rowling', 'Fantasy', '9781408855652', 4),
  b('Harry Potter and the Chamber of Secrets', 'J.K. Rowling', 'Fantasy', '9781408855669', 3),
  b('Harry Potter and the Prisoner of Azkaban', 'J.K. Rowling', 'Fantasy', '9781408855676', 3),
  b('Harry Potter and the Goblet of Fire', 'J.K. Rowling', 'Fantasy', '9781408855683', 3),
  b('Harry Potter and the Order of the Phoenix', 'J.K. Rowling', 'Fantasy', '9781408855690', 3),
  b('Harry Potter and the Half-Blood Prince', 'J.K. Rowling', 'Fantasy', '9781408855706', 3),
  b('Harry Potter and the Deathly Hallows', 'J.K. Rowling', 'Fantasy', '9781408855713', 3),
];