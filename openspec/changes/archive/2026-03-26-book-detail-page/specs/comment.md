# Spec: 留言功能

## 功能描述

用户可以对书本发表留言评论。

## 需求

### REQ-COMMENT-001: 发表留言
- 所有登录用户都可留言
- 留言内容不能为空
- 留言与评分独立，可单独操作

### REQ-COMMENT-002: 留言列表
- 按时间倒序排列（最新在前）
- 显示：用户名、留言内容、发表时间

### REQ-COMMENT-003: 留言限制
- 内容长度：1-500字
- 同一用户可发表多条留言

## API 接口

### GET /api/books/:id/comments
```
Response 200:
{
  "success": true,
  "comments": [
    {
      "id": "string",
      "userId": "string",
      "username": "string",
      "content": "string",
      "createdAt": "datetime"
    }
  ]
}
```

### POST /api/books/:id/comment
```
Request:
{
  "content": "string (1-500字)"
}

Response 200:
{
  "success": true,
  "comment": {
    "id": "string",
    "userId": "string",
    "username": "string",
    "content": "string",
    "createdAt": "datetime"
  }
}

Response 400:
{
  "success": false,
  "message": "留言内容不能为空" | "留言内容不能超过500字"
}
```

## 数据结构

### comments.json
```json
{
  "id": "string (UUID)",
  "userId": "string",
  "username": "string",
  "bookId": "string",
  "content": "string",
  "createdAt": "datetime"
}
```
