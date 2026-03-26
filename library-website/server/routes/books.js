const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getBooks, saveBooks, getBorrows, saveBorrows } = require('../utils/db');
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

module.exports = router;
