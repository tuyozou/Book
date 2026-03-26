const API = {
  BASE_URL: '',
  
  getToken() {
    return localStorage.getItem('token');
  },
  
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },
  
  async request(endpoint, options = {}) {
    const url = `${this.BASE_URL}${endpoint}`;
    const config = {
      headers: this.getHeaders(),
      ...options
    };
    
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      // Handle unauthorized
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  },
  
  // Get all books
  async getBooks() {
    return this.request('/api/books');
  },
  
  // Borrow a book
  async borrowBook(bookId) {
    return this.request(`/api/books/${bookId}/borrow`, {
      method: 'POST'
    });
  },
  
  // Return a book
  async returnBook(bookId) {
    return this.request(`/api/books/${bookId}/return`, {
      method: 'POST'
    });
  },
  
  // Get my borrows
  async getMyBorrows() {
    return this.request('/api/user/borrows');
  },
  
  // Logout
  async logout() {
    return this.request('/api/auth/logout', {
      method: 'POST'
    });
  },
  
  // Get single book details
  async getBookDetail(bookId) {
    return this.request(`/api/books/${bookId}`);
  },
  
  // Rate a book
  async rateBook(bookId, score) {
    return this.request(`/api/books/${bookId}/rate`, {
      method: 'POST',
      body: JSON.stringify({ score })
    });
  },
  
  // Get comments for a book
  async getComments(bookId) {
    return this.request(`/api/books/${bookId}/comments`);
  },
  
  // Add a comment to a book
  async addComment(bookId, content) {
    return this.request(`/api/books/${bookId}/comment`, {
      method: 'POST',
      body: JSON.stringify({ content })
    });
  }
};
