# Spec: 评分功能

## 功能描述

用户可以对书本进行1-5星评分，评分可修改。

## 需求

### REQ-RATING-001: 评分
- 所有登录用户都可评分
- 评分范围：1-5星
- 显示时转换：星数 × 2 = 分数 (2-10分)

### REQ-RATING-002: 修改评分
- 用户可以修改自己的评分
- 同一用户对同一本书只有一条评分记录
- 修改时更新 updatedAt 字段

### REQ-RATING-003: 平均分计算
- 平均分 = 所有评分总和 / 评分人数 × 2
- 保留1位小数
- 无评分时显示"暂无评分"

### REQ-RATING-004: 评分显示
- 用五角星图标显示
- 满星：★ 空星：☆
- 支持半星显示平均分

## API 接口

### POST /api/books/:id/rate
```
Request:
{
  "score": "number (1-5)"
}

Response 200:
{
  "success": true,
  "rating": {
    "id": "string",
    "score": "number",
    "createdAt": "datetime",
    "updatedAt": "datetime"
  },
  "bookRating": {
    "average": "number",
    "count": "number"
  }
}

Response 400:
{
  "success": false,
  "message": "评分需在1-5之间"
}
```

## 数据结构

### ratings.json
```json
{
  "id": "string (UUID)",
  "userId": "string",
  "bookId": "string",
  "score": "number (1-5)",
  "createdAt": "datetime",
  "updatedAt": "datetime"
}
```
