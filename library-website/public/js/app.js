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

// Tab switching
const tabs = document.querySelectorAll('.tab');
const tabContents = document.querySelectorAll('.tab-content');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const targetId = tab.dataset.tab;
    
    // Update active tab
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    
    // Update active content
    tabContents.forEach(content => {
      content.classList.remove('active');
      if (content.id === targetId) {
        content.classList.add('active');
      }
    });
    
    // Refresh content
    if (targetId === 'all-books') {
      loadBooks();
    } else if (targetId === 'my-borrows') {
      loadMyBorrows();
    }
  });
});

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await API.logout();
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
});

// Format borrowers display
function formatBorrowers(borrowers) {
  if (!borrowers || borrowers.length === 0) {
    return '';
  }
  
  if (borrowers.length <= 2) {
    const names = borrowers.map(b => b.username).join('、');
    return `已被 ${names} 借阅`;
  } else {
    return `已被 ${borrowers[0].username} 等${borrowers.length}人借阅`;
  }
}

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

// Load all books
async function loadBooks() {
  const bookList = document.getElementById('bookList');
  bookList.innerHTML = '<div class="loading">加载中...</div>';
  
  try {
    const data = await API.getBooks();
    
    if (!data || !data.success) {
      bookList.innerHTML = '<div class="empty-state">加载失败</div>';
      return;
    }
    
    if (data.books.length === 0) {
      bookList.innerHTML = '<div class="empty-state">暂无书本</div>';
      return;
    }
    
    bookList.innerHTML = data.books.map(book => {
      const isAvailable = book.availableStock > 0;
      const canBorrow = isAvailable && !book.borrowedByMe;
      
      let buttonText = '借书';
      let buttonClass = 'borrow-btn';
      let buttonDisabled = false;
      
      if (book.borrowedByMe) {
        buttonText = '已借阅';
        buttonClass = 'borrow-btn borrowed';
        buttonDisabled = true;
      } else if (!isAvailable) {
        buttonText = '已借完';
        buttonDisabled = true;
      }
      
      const stockClass = isAvailable ? 'available' : 'unavailable';
      const stockText = isAvailable ? '可借' : '已借完';
      const borrowersText = formatBorrowers(book.borrowers);
      
      return `
        <div class="book-card">
          <div class="book-info">
            <a href="book.html?id=${book.id}" class="book-title-link">${book.title}</a>
            <div class="book-author">作者：${book.author}</div>
            <div class="book-stock ${stockClass}">
              库存：${book.availableStock}/${book.totalStock} ${stockText}
            </div>
            ${borrowersText ? `<div class="book-borrowers">${borrowersText}</div>` : ''}
          </div>
          <div class="book-action">
            <button class="${buttonClass}" 
                    data-book-id="${book.id}" 
                    ${buttonDisabled ? 'disabled' : ''}
                    onclick="handleBorrow('${book.id}')">
              ${buttonText}
            </button>
          </div>
        </div>
      `;
    }).join('');
  } catch (error) {
    console.error('Failed to load books:', error);
    bookList.innerHTML = '<div class="empty-state">加载失败，请刷新重试</div>';
  }
}

// Handle borrow action
async function handleBorrow(bookId) {
  const button = document.querySelector(`button[data-book-id="${bookId}"]`);
  if (button) {
    button.disabled = true;
    button.textContent = '处理中...';
  }
  
  try {
    const data = await API.borrowBook(bookId);
    
    if (data && data.success) {
      // Refresh books list
      loadBooks();
    } else {
      alert(data?.message || '借书失败');
      loadBooks();
    }
  } catch (error) {
    console.error('Borrow failed:', error);
    alert('借书失败，请重试');
    loadBooks();
  }
}

// Load my borrows
async function loadMyBorrows() {
  const container = document.getElementById('myBorrowsContent');
  container.innerHTML = '<div class="loading">加载中...</div>';
  
  try {
    const data = await API.getMyBorrows();
    
    if (!data || !data.success) {
      container.innerHTML = '<div class="empty-state">加载失败</div>';
      return;
    }
    
    let html = '';
    
    // Current borrows
    if (data.current && data.current.length > 0) {
      html += `<div class="section-title">当前借阅 (${data.current.length}本)</div>`;
      html += '<div class="book-list">';
      html += data.current.map(borrow => `
        <div class="book-card">
          <div class="book-info">
            <div class="book-title">${borrow.bookTitle}</div>
            <div class="book-author">作者：${borrow.bookAuthor}</div>
            <div class="borrow-time">借阅时间：${formatDate(borrow.borrowedAt)}</div>
          </div>
          <div class="book-action">
            <button class="return-btn" 
                    data-borrow-book-id="${borrow.bookId}"
                    onclick="handleReturn('${borrow.bookId}')">
              还书
            </button>
          </div>
        </div>
      `).join('');
      html += '</div>';
    } else {
      html += '<div class="section-title">当前借阅 (0本)</div>';
      html += '<div class="empty-state">暂无借阅</div>';
    }
    
    // History
    if (data.history && data.history.length > 0) {
      html += `<div class="section-title">借阅历史</div>`;
      html += '<div class="book-list">';
      html += data.history.map(borrow => `
        <div class="book-card history-card">
          <div class="book-info">
            <div class="book-title">${borrow.bookTitle}</div>
            <div class="book-author">作者：${borrow.bookAuthor}</div>
            <div class="borrow-time">
              借阅：${formatDate(borrow.borrowedAt)} → 归还：${formatDate(borrow.returnedAt)}
            </div>
          </div>
        </div>
      `).join('');
      html += '</div>';
    }
    
    container.innerHTML = html || '<div class="empty-state">暂无借阅记录</div>';
  } catch (error) {
    console.error('Failed to load borrows:', error);
    container.innerHTML = '<div class="empty-state">加载失败，请刷新重试</div>';
  }
}

// Handle return action
async function handleReturn(bookId) {
  const button = document.querySelector(`button[data-borrow-book-id="${bookId}"]`);
  if (button) {
    button.disabled = true;
    button.textContent = '处理中...';
  }
  
  try {
    const data = await API.returnBook(bookId);
    
    if (data && data.success) {
      // Refresh my borrows list
      loadMyBorrows();
    } else {
      alert(data?.message || '还书失败');
      loadMyBorrows();
    }
  } catch (error) {
    console.error('Return failed:', error);
    alert('还书失败，请重试');
    loadMyBorrows();
  }
}

// Initial load
loadBooks();
