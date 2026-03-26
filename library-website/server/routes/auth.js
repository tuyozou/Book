const express = require('express');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { getUsers, saveUsers } = require('../utils/db');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// Hash password with SHA256
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { username, password } = req.body;
  
  // Validation
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码不能为空'
    });
  }
  
  if (username.length < 3 || username.length > 20) {
    return res.status(400).json({
      success: false,
      message: '用户名长度需在3-20字符之间'
    });
  }
  
  if (password.length < 6 || password.length > 50) {
    return res.status(400).json({
      success: false,
      message: '密码长度需在6-50字符之间'
    });
  }
  
  const users = getUsers();
  
  // Check if username exists
  if (users.find(u => u.username === username)) {
    return res.status(400).json({
      success: false,
      message: '用户名已存在'
    });
  }
  
  // Create new user
  const newUser = {
    id: uuidv4(),
    username,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  saveUsers(users);
  
  // Generate token and return
  const token = generateToken(newUser);
  
  res.json({
    success: true,
    token,
    user: {
      id: newUser.id,
      username: newUser.username
    }
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码不能为空'
    });
  }
  
  const users = getUsers();
  const user = users.find(u => u.username === username);
  
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(401).json({
      success: false,
      message: '用户名或密码错误'
    });
  }
  
  const token = generateToken(user);
  
  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username
    }
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  // Since we use JWT, logout is handled client-side by removing the token
  res.json({
    success: true
  });
});

module.exports = router;
