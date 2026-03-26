const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getBooks, saveBooks, getBorrows, saveBorrows, getRatings, saveRatings, getComments, saveComments } = require('../utils/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/books - Get all books with borrower info
router.get('/books', authMiddleware, (req, res) => {
  const books = getBooks();
  const borrows = getBorrows();
  const currentUserId = req.user.id;
  
  const booksWithInfo = books.map(book => {
    // Get current borrowers (not returned)
    const currentBorrows = borrows.filter(b => b.bookId === book.id && !b.returnedAt);
    const borrowers = currentBorrows.map(b => ({
      userId: b.userId,
      username: b.username
    }));
    
    // Check if current user has borrowed this book
    const borrowedByMe = currentBorrows.some(b => b.userId === currentUserId);
    
    return {
      id: book.id,
      title: book.title,
      author: book.author,
      totalStock: book.totalStock,
      availableStock: book.availableStock,
      borrowers,
      borrowedByMe
    };
  });
  
  res.json({
    success: true,
    books: booksWithInfo
  });
});

// POST /api/books/:id/borrow - Borrow a book
router.post('/books/:id/borrow', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  const username = req.user.username;
  
  const books = getBooks();
  const borrows = getBorrows();
  
  // Find the book
  const bookIndex = books.findIndex(b => b.id === bookId);
  if (bookIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  const book = books[bookIndex];
  
  // Check if user already borrowed this book (not returned)
  const existingBorrow = borrows.find(b => 
    b.bookId === bookId && 
    b.userId === userId && 
    !b.returnedAt
  );
  
  if (existingBorrow) {
    return res.status(400).json({
      success: false,
      message: '您已借阅过此书'
    });
  }
  
  // Check stock
  if (book.availableStock <= 0) {
    return res.status(400).json({
      success: false,
      message: '库存不足'
    });
  }
  
  // Create borrow record
  const newBorrow = {
    id: uuidv4(),
    userId,
    username,
    bookId,
    bookTitle: book.title,
    bookAuthor: book.author,
    borrowedAt: new Date().toISOString(),
    returnedAt: null
  };
  
  // Update stock
  books[bookIndex].availableStock -= 1;
  
  // Save
  borrows.push(newBorrow);
  saveBooks(books);
  saveBorrows(borrows);
  
  res.json({
    success: true,
    borrow: {
      id: newBorrow.id,
      bookId: newBorrow.bookId,
      bookTitle: newBorrow.bookTitle,
      borrowedAt: newBorrow.borrowedAt
    }
  });
});

// POST /api/books/:id/return - Return a book
router.post('/books/:id/return', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  
  const books = getBooks();
  const borrows = getBorrows();
  
  // Find the borrow record
  const borrowIndex = borrows.findIndex(b => 
    b.bookId === bookId && 
    b.userId === userId && 
    !b.returnedAt
  );
  
  if (borrowIndex === -1) {
    return res.status(400).json({
      success: false,
      message: '未找到借阅记录'
    });
  }
  
  // Find the book
  const bookIndex = books.findIndex(b => b.id === bookId);
  if (bookIndex === -1) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  // Update borrow record
  borrows[borrowIndex].returnedAt = new Date().toISOString();
  
  // Update stock
  books[bookIndex].availableStock += 1;
  
  // Save
  saveBooks(books);
  saveBorrows(borrows);
  
  res.json({
    success: true,
    borrow: {
      id: borrows[borrowIndex].id,
      returnedAt: borrows[borrowIndex].returnedAt
    }
  });
});

// GET /api/user/borrows - Get current user's borrows
router.get('/user/borrows', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const borrows = getBorrows();
  
  // Filter user's borrows
  const userBorrows = borrows.filter(b => b.userId === userId);
  
  // Separate current and history
  const current = userBorrows
    .filter(b => !b.returnedAt)
    .map(b => ({
      id: b.id,
      bookId: b.bookId,
      bookTitle: b.bookTitle,
      bookAuthor: b.bookAuthor,
      borrowedAt: b.borrowedAt
    }))
    .sort((a, b) => new Date(b.borrowedAt) - new Date(a.borrowedAt));
  
  const history = userBorrows
    .filter(b => b.returnedAt)
    .map(b => ({
      id: b.id,
      bookId: b.bookId,
      bookTitle: b.bookTitle,
      bookAuthor: b.bookAuthor,
      borrowedAt: b.borrowedAt,
      returnedAt: b.returnedAt
    }))
    .sort((a, b) => new Date(b.borrowedAt) - new Date(a.borrowedAt));
  
  res.json({
    success: true,
    current,
    history
  });
});

// GET /api/books/:id - Get single book details with rating info
router.get('/books/:id', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  
  const books = getBooks();
  const borrows = getBorrows();
  const ratings = getRatings();
  
  // Find the book
  const book = books.find(b => b.id === bookId);
  if (!book) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  // Check if current user has borrowed this book
  const currentBorrows = borrows.filter(b => b.bookId === bookId && !b.returnedAt);
  const borrowedByMe = currentBorrows.some(b => b.userId === userId);
  
  // Calculate rating statistics
  const bookRatings = ratings.filter(r => r.bookId === bookId);
  const ratingCount = bookRatings.length;
  let ratingAverage = 0;
  if (ratingCount > 0) {
    const totalScore = bookRatings.reduce((sum, r) => sum + r.score, 0);
    ratingAverage = Math.round((totalScore / ratingCount) * 2 * 10) / 10; // Convert to 10-point scale
  }
  
  // Get current user's rating
  const myRatingRecord = bookRatings.find(r => r.userId === userId);
  const myRating = myRatingRecord ? myRatingRecord.score : null;
  
  res.json({
    success: true,
    book: {
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      publishDate: book.publishDate,
      description: book.description,
      totalStock: book.totalStock,
      availableStock: book.availableStock,
      borrowedByMe,
      rating: {
        average: ratingAverage,
        count: ratingCount
      },
      myRating
    }
  });
});

// POST /api/books/:id/rate - Rate a book (create or update)
router.post('/books/:id/rate', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  const { score } = req.body;
  
  // Validate score
  if (!score || score < 1 || score > 5 || !Number.isInteger(score)) {
    return res.status(400).json({
      success: false,
      message: '评分需在1-5之间'
    });
  }
  
  const books = getBooks();
  const ratings = getRatings();
  
  // Check if book exists
  const book = books.find(b => b.id === bookId);
  if (!book) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  const now = new Date().toISOString();
  
  // Check if user already rated this book
  const existingIndex = ratings.findIndex(r => r.bookId === bookId && r.userId === userId);
  
  let rating;
  if (existingIndex !== -1) {
    // Update existing rating
    ratings[existingIndex].score = score;
    ratings[existingIndex].updatedAt = now;
    rating = ratings[existingIndex];
  } else {
    // Create new rating
    rating = {
      id: uuidv4(),
      userId,
      bookId,
      score,
      createdAt: now,
      updatedAt: now
    };
    ratings.push(rating);
  }
  
  saveRatings(ratings);
  
  // Calculate new average
  const bookRatings = ratings.filter(r => r.bookId === bookId);
  const ratingCount = bookRatings.length;
  const totalScore = bookRatings.reduce((sum, r) => sum + r.score, 0);
  const ratingAverage = Math.round((totalScore / ratingCount) * 2 * 10) / 10;
  
  res.json({
    success: true,
    rating: {
      id: rating.id,
      score: rating.score,
      createdAt: rating.createdAt,
      updatedAt: rating.updatedAt
    },
    bookRating: {
      average: ratingAverage,
      count: ratingCount
    }
  });
});

// GET /api/books/:id/comments - Get comments for a book
router.get('/books/:id/comments', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  
  const books = getBooks();
  const comments = getComments();
  
  // Check if book exists
  const book = books.find(b => b.id === bookId);
  if (!book) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  // Get comments for this book, sorted by createdAt descending
  const bookComments = comments
    .filter(c => c.bookId === bookId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(c => ({
      id: c.id,
      userId: c.userId,
      username: c.username,
      content: c.content,
      createdAt: c.createdAt
    }));
  
  res.json({
    success: true,
    comments: bookComments
  });
});

// POST /api/books/:id/comment - Add a comment to a book
router.post('/books/:id/comment', authMiddleware, (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  const username = req.user.username;
  const { content } = req.body;
  
  // Validate content
  if (!content || content.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: '留言内容不能为空'
    });
  }
  
  if (content.length > 500) {
    return res.status(400).json({
      success: false,
      message: '留言内容不能超过500字'
    });
  }
  
  const books = getBooks();
  const comments = getComments();
  
  // Check if book exists
  const book = books.find(b => b.id === bookId);
  if (!book) {
    return res.status(404).json({
      success: false,
      message: '书本不存在'
    });
  }
  
  // Create new comment
  const newComment = {
    id: uuidv4(),
    userId,
    username,
    bookId,
    content: content.trim(),
    createdAt: new Date().toISOString()
  };
  
  comments.push(newComment);
  saveComments(comments);
  
  res.json({
    success: true,
    comment: {
      id: newComment.id,
      userId: newComment.userId,
      username: newComment.username,
      content: newComment.content,
      createdAt: newComment.createdAt
    }
  });
});

module.exports = router;
