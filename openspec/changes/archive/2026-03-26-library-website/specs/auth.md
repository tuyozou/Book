# Spec: 用户认证

## 功能描述

用户可以注册新账号和登录已有账号。

## 需求

### REQ-AUTH-001: 用户注册
- 输入：用户名、密码
- 用户名唯一性检查
- 密码使用 SHA256 哈希存储
- 注册成功后自动登录

### REQ-AUTH-002: 用户登录
- 输入：用户名、密码
- 验证用户名和密码匹配
- 返回 JWT Token 和用户信息
- Token 存储在 localStorage

### REQ-AUTH-003: 用户登出
- 清除 localStorage 中的 Token
- 跳转到登录页

### REQ-AUTH-004: 认证保护
- 主页面需要登录才能访问
- 未登录用户访问主页面时跳转到登录页
- API 请求需携带有效 Token

## API 接口

### POST /api/auth/register
```
Request:
{
  "username": "string (3-20字符)",
  "password": "string (6-50字符)"
}

Response 200:
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "string",
    "username": "string"
  }
}

Response 400:
{
  "success": false,
  "message": "用户名已存在"
}
```

### POST /api/auth/login
```
Request:
{
  "username": "string",
  "password": "string"
}

Response 200:
{
  "success": true,
  "token": "jwt_token",
  "user": {
    "id": "string",
    "username": "string"
  }
}

Response 401:
{
  "success": false,
  "message": "用户名或密码错误"
}
```

### POST /api/auth/logout
```
Response 200:
{
  "success": true
}
```
