# Tasks: 借书网站

## 任务列表

### 1. 项目初始化
- [x] 1.1 创建项目目录结构
- [x] 1.2 初始化 package.json
- [x] 1.3 安装依赖 (express, crypto, uuid, cors)
- [x] 1.4 创建初始数据文件 (users.json, books.json, borrows.json)

### 2. 后端 - 基础设施
- [x] 2.1 创建 Express 服务器入口 (server/index.js)
- [x] 2.2 创建 JSON 文件读写工具 (server/utils/db.js)
- [x] 2.3 创建认证中间件 (server/middleware/auth.js)

### 3. 后端 - 认证 API
- [x] 3.1 实现注册接口 POST /api/auth/register
- [x] 3.2 实现登录接口 POST /api/auth/login
- [x] 3.3 实现登出接口 POST /api/auth/logout

### 4. 后端 - 书本 API
- [x] 4.1 实现获取书本列表 GET /api/books
- [x] 4.2 实现借书接口 POST /api/books/:id/borrow
- [x] 4.3 实现还书接口 POST /api/books/:id/return
- [x] 4.4 实现获取我的借阅 GET /api/user/borrows

### 5. 前端 - 登录页面
- [x] 5.1 创建 login.html 页面结构
- [x] 5.2 添加登录/注册表单样式
- [x] 5.3 实现 auth.js 登录注册逻辑

### 6. 前端 - 主页面
- [x] 6.1 创建 index.html 页面结构 (Tab 切换)
- [x] 6.2 创建 api.js API 调用封装
- [x] 6.3 实现所有书本列表展示
- [x] 6.4 实现借阅者信息显示逻辑
- [x] 6.5 实现借书按钮逻辑
- [x] 6.6 实现我的借书列表 (当前借阅 + 历史)
- [x] 6.7 实现还书按钮逻辑

### 7. 前端 - 样式
- [x] 7.1 创建整体布局样式
- [x] 7.2 创建书本卡片样式
- [x] 7.3 创建按钮状态样式 (可用/禁用)
- [x] 7.4 创建 Tab 切换样式

### 8. 集成测试
- [x] 8.1 测试注册登录流程
- [x] 8.2 测试借书流程
- [x] 8.3 测试还书流程
- [x] 8.4 测试重复借阅限制

## 依赖关系

```
1.项目初始化
    │
    ▼
2.后端基础设施 ──────────────────────┐
    │                               │
    ▼                               ▼
3.认证API ◀──────────────────── 4.书本API
    │                               │
    ▼                               ▼
5.登录页面                      6.主页面
    │                               │
    └───────────────┬───────────────┘
                    ▼
               7.样式完善
                    │
                    ▼
               8.集成测试
```
