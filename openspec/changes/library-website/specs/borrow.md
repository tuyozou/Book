# Spec: 借阅管理

## 功能描述

用户可以借书和还书，查看自己的当前借阅和借阅历史。

## 需求

### REQ-BORROW-001: 借书
- 前置条件：用户已登录，书本可借数 > 0，用户未借过此书
- 操作：创建借阅记录，书本可借数 - 1
- 结果：刷新书本列表和我的借书列表

### REQ-BORROW-002: 还书
- 前置条件：用户已登录，借阅记录存在且未还
- 操作：更新借阅记录的 returnedAt，书本可借数 + 1
- 结果：刷新书本列表和我的借书列表

### REQ-BORROW-003: 同一本书不可重复借阅
- 如果用户已有该书的未还借阅记录，则不能再借
- 还书后可以再次借阅

### REQ-BORROW-004: 我的借书列表
- 分两部分显示：
  1. 当前借阅（returnedAt = null）：显示还书按钮
  2. 借阅历史（returnedAt != null）：只读，显示借阅和归还时间
- 按借阅时间倒序排列

## API 接口

### POST /api/books/:id/borrow
```
Response 200:
{
  "success": true,
  "borrow": {
    "id": "string",
    "bookId": "string",
    "bookTitle": "string",
    "borrowedAt": "datetime"
  }
}

Response 400:
{
  "success": false,
  "message": "库存不足" | "您已借阅过此书"
}
```

### POST /api/books/:id/return
```
Response 200:
{
  "success": true,
  "borrow": {
    "id": "string",
    "returnedAt": "datetime"
  }
}

Response 400:
{
  "success": false,
  "message": "未找到借阅记录"
}
```

### GET /api/user/borrows
```
Response 200:
{
  "success": true,
  "current": [
    {
      "id": "string",
      "bookId": "string",
      "bookTitle": "string",
      "bookAuthor": "string",
      "borrowedAt": "datetime"
    }
  ],
  "history": [
    {
      "id": "string",
      "bookId": "string",
      "bookTitle": "string",
      "bookAuthor": "string",
      "borrowedAt": "datetime",
      "returnedAt": "datetime"
    }
  ]
}
```
