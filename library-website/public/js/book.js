// Check authentication
(function() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'login.html';
    return;
  }
  
  // Display username
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  document.getElementById('username').textContent = user.username || '用户';
})();

// Get book ID from URL
function getBookId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await API.logout();
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
});

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// Render stars for display (with half stars support)
function renderStars(score, maxScore = 10) {
  const starCount = 5;
  const starValue = score / 2; // Convert 10-point to 5-star
  let stars = '';
  
  for (let i = 1; i <= starCount; i++) {
    if (i <= Math.floor(starValue)) {
      stars += '★';
    } else if (i - 0.5 <= starValue) {
      stars += '★'; // Could use half-star here, but keeping simple
    } else {
      stars += '☆';
    }
  }
  
  return stars;
}

// Current book data
let currentBook = null;
let myCurrentRating = null;

// Load book details
async function loadBookDetail() {
  const bookId = getBookId();
  if (!bookId) {
    document.getElementById('bookDetail').innerHTML = '<div class="empty-state">未找到书本</div>';
    return;
  }
  
  try {
    const data = await API.getBookDetail(bookId);
    
    if (!data || !data.success) {
      document.getElementById('bookDetail').innerHTML = '<div class="empty-state">加载失败</div>';
      return;
    }
    
    currentBook = data.book;
    myCurrentRating = data.book.myRating;
    
    renderBookDetail(data.book);
    renderMyRating(data.book.myRating);
    loadComments();
    
    // Show sections
    document.getElementById('descriptionSection').style.display = 'block';
    document.getElementById('ratingSection').style.display = 'block';
    document.getElementById('commentsSection').style.display = 'block';
    
  } catch (error) {
    console.error('Failed to load book detail:', error);
    document.getElementById('bookDetail').innerHTML = '<div class="empty-state">加载失败，请刷新重试</div>';
  }
}

// Render book detail card
function renderBookDetail(book) {
  const isAvailable = book.availableStock > 0;
  const canBorrow = isAvailable && !book.borrowedByMe;
  
  let buttonText = '借书';
  let buttonDisabled = false;
  
  if (book.borrowedByMe) {
    buttonText = '已借阅';
    buttonDisabled = true;
  } else if (!isAvailable) {
    buttonText = '已借完';
    buttonDisabled = true;
  }
  
  const ratingText = book.rating.count > 0 
    ? `${renderStars(book.rating.average)} ${book.rating.average}分 (${book.rating.count}人评价)`
    : '暂无评分';
  
  document.getElementById('bookDetail').innerHTML = `
    <div class="book-detail-content">
      <div class="book-cover">
        <img src="${book.cover}" alt="${book.title}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22150%22 height=%22200%22><rect fill=%22%23ddd%22 width=%22150%22 height=%22200%22/><text fill=%22%23999%22 x=%2250%%22 y=%2250%%22 text-anchor=%22middle%22>暂无封面</text></svg>'">
      </div>
      <div class="book-meta">
        <h2 class="book-detail-title">${book.title}</h2>
        <p class="book-detail-author">作者：${book.author}</p>
        <p class="book-detail-date">出版日期：${book.publishDate}</p>
        <p class="book-detail-stock ${isAvailable ? 'available' : 'unavailable'}">
          库存：${book.availableStock}/${book.totalStock} ${isAvailable ? '可借' : '已借完'}
        </p>
        <p class="book-detail-rating">${ratingText}</p>
        <button class="borrow-btn detail-borrow-btn" 
                id="borrowBtn"
                ${buttonDisabled ? 'disabled' : ''}>
          ${buttonText}
        </button>
      </div>
    </div>
  `;
  
  // Set description
  document.getElementById('bookDescription').textContent = book.description;
  
  // Add borrow button handler
  const borrowBtn = document.getElementById('borrowBtn');
  if (borrowBtn && !buttonDisabled) {
    borrowBtn.addEventListener('click', handleBorrow);
  }
}

// Handle borrow
async function handleBorrow() {
  const borrowBtn = document.getElementById('borrowBtn');
  borrowBtn.disabled = true;
  borrowBtn.textContent = '处理中...';
  
  try {
    const data = await API.borrowBook(currentBook.id);
    
    if (data && data.success) {
      loadBookDetail(); // Refresh
    } else {
      alert(data?.message || '借书失败');
      loadBookDetail();
    }
  } catch (error) {
    console.error('Borrow failed:', error);
    alert('借书失败，请重试');
    loadBookDetail();
  }
}

// Render my rating section
function renderMyRating(rating) {
  const stars = document.querySelectorAll('#myStarRating .star');
  const hint = document.getElementById('ratingHint');
  
  if (rating) {
    // Show current rating
    stars.forEach((star, index) => {
      star.textContent = index < rating ? '★' : '☆';
      star.classList.toggle('filled', index < rating);
    });
    hint.textContent = `已评: ${rating * 2}分 (点击可修改)`;
  } else {
    // No rating yet
    stars.forEach(star => {
      star.textContent = '☆';
      star.classList.remove('filled');
    });
    hint.textContent = '点击星星评分';
  }
}

// Star rating interaction
const starRating = document.getElementById('myStarRating');
const stars = starRating.querySelectorAll('.star');

// Hover effect
stars.forEach((star, index) => {
  star.addEventListener('mouseenter', () => {
    stars.forEach((s, i) => {
      s.textContent = i <= index ? '★' : '☆';
    });
  });
  
  star.addEventListener('mouseleave', () => {
    // Restore current rating
    const rating = myCurrentRating || 0;
    stars.forEach((s, i) => {
      s.textContent = i < rating ? '★' : '☆';
    });
  });
  
  // Click to rate
  star.addEventListener('click', async () => {
    const score = parseInt(star.dataset.value);
    await handleRate(score);
  });
});

// Handle rating
async function handleRate(score) {
  try {
    const data = await API.rateBook(currentBook.id, score);
    
    if (data && data.success) {
      myCurrentRating = score;
      renderMyRating(score);
      
      // Update book rating display
      if (data.bookRating) {
        const ratingText = `${renderStars(data.bookRating.average)} ${data.bookRating.average}分 (${data.bookRating.count}人评价)`;
        document.querySelector('.book-detail-rating').textContent = ratingText;
      }
    } else {
      alert(data?.message || '评分失败');
    }
  } catch (error) {
    console.error('Rate failed:', error);
    alert('评分失败，请重试');
  }
}

// Load comments
async function loadComments() {
  const bookId = getBookId();
  
  try {
    const data = await API.getComments(bookId);
    
    if (!data || !data.success) {
      document.getElementById('commentsList').innerHTML = '<div class="empty-state">加载失败</div>';
      return;
    }
    
    document.getElementById('commentCount').textContent = data.comments.length;
    
    if (data.comments.length === 0) {
      document.getElementById('commentsList').innerHTML = '<div class="empty-state">暂无留言</div>';
      return;
    }
    
    document.getElementById('commentsList').innerHTML = data.comments.map(comment => `
      <div class="comment-card">
        <div class="comment-header">
          <span class="comment-author">${comment.username}</span>
          <span class="comment-time">${formatDate(comment.createdAt)}</span>
        </div>
        <p class="comment-content">${escapeHtml(comment.content)}</p>
      </div>
    `).join('');
    
  } catch (error) {
    console.error('Failed to load comments:', error);
    document.getElementById('commentsList').innerHTML = '<div class="empty-state">加载失败</div>';
  }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Submit comment
document.getElementById('submitComment').addEventListener('click', async () => {
  const input = document.getElementById('commentInput');
  const content = input.value.trim();
  
  if (!content) {
    alert('请输入留言内容');
    return;
  }
  
  const submitBtn = document.getElementById('submitComment');
  submitBtn.disabled = true;
  submitBtn.textContent = '发送中...';
  
  try {
    const data = await API.addComment(currentBook.id, content);
    
    if (data && data.success) {
      input.value = '';
      loadComments(); // Refresh comments
    } else {
      alert(data?.message || '发送失败');
    }
  } catch (error) {
    console.error('Comment failed:', error);
    alert('发送失败，请重试');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = '发送';
  }
});

// Initial load
loadBookDetail();
