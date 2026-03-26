const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');

function readJSON(filename) {
  const filePath = path.join(dataDir, filename);
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
}

function writeJSON(filename, data) {
  const filePath = path.join(dataDir, filename);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
    return false;
  }
}

// Convenience functions for each data type
function getUsers() {
  return readJSON('users.json');
}

function saveUsers(users) {
  return writeJSON('users.json', users);
}

function getBooks() {
  return readJSON('books.json');
}

function saveBooks(books) {
  return writeJSON('books.json', books);
}

function getBorrows() {
  return readJSON('borrows.json');
}

function saveBorrows(borrows) {
  return writeJSON('borrows.json', borrows);
}

function getRatings() {
  return readJSON('ratings.json');
}

function saveRatings(ratings) {
  return writeJSON('ratings.json', ratings);
}

function getComments() {
  return readJSON('comments.json');
}

function saveComments(comments) {
  return writeJSON('comments.json', comments);
}

module.exports = {
  readJSON,
  writeJSON,
  getUsers,
  saveUsers,
  getBooks,
  saveBooks,
  getBorrows,
  saveBorrows,
  getRatings,
  saveRatings,
  getComments,
  saveComments
};
