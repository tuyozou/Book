// Check if already logged in
(function() {
  const token = localStorage.getItem('token');
  if (token) {
    window.location.href = 'index.html';
  }
})();

const API_BASE = '';

const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('errorMessage');

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = '';
}

function setLoading(loading) {
  loginBtn.disabled = loading;
  registerBtn.disabled = loading;
  loginBtn.textContent = loading ? '处理中...' : '登录';
  registerBtn.textContent = loading ? '处理中...' : '注册';
}

async function handleAuth(action) {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  
  clearError();
  
  if (!username || !password) {
    showError('请输入用户名和密码');
    return;
  }
  
  setLoading(true);
  
  try {
    const response = await fetch(`${API_BASE}/api/auth/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    
    if (data.success) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'index.html';
    } else {
      showError(data.message || '操作失败');
    }
  } catch (error) {
    showError('网络错误，请稍后重试');
    console.error('Auth error:', error);
  } finally {
    setLoading(false);
  }
}

loginBtn.addEventListener('click', () => handleAuth('login'));
registerBtn.addEventListener('click', () => handleAuth('register'));

// Allow Enter key to submit
passwordInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleAuth('login');
  }
});
