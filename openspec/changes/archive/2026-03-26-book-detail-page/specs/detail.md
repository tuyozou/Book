# Spec: 书本详情

## 功能描述

展示单本书的完整信息，包括封面、出版日期、简介和评分统计。

## 需求

### REQ-DETAIL-001: 获取书本详情
- 根据书本ID获取完整信息
- 返回：书名、作者、封面URL、出版日期、简介
- 返回：库存状态（总数、可借数）
- 返回：当前用户是否已借阅此书

### REQ-DETAIL-002: 评分统计
- 返回平均评分（1-5星转换为2-10分显示）
- 返回评分人数
- 返回当前用户的评分（如有）

### REQ-DETAIL-003: 书本数据扩展
- 封面(cover)：图片URL
- 出版日期(publishDate)：YYYY-MM-DD 格式
- 简介(description)：100-500字

## API 接口

### GET /api/books/:id
```
Response 200:
{
  "success": true,
  "book": {
    "id": "string",
    "title": "string",
    "author": "string",
    "cover": "string (URL)",
    "publishDate": "string (YYYY-MM-DD)",
    "description": "string (100-500字)",
    "totalStock": "number",
    "availableStock": "number",
    "borrowedByMe": "boolean",
    "rating": {
      "average": "number (0-10, 保留1位小数)",
      "count": "number"
    },
    "myRating": "number (1-5) | null"
  }
}

Response 404:
{
  "success": false,
  "message": "书本不存在"
}
```

## 初始书本数据扩展

| 书名 | 封面 | 出版日期 | 简介 |
|------|------|----------|------|
| 三体 | 豆瓣图片URL | 2008-01-01 | 《三体》是刘慈欣创作的系列长篇科幻小说... |
| 百年孤独 | 豆瓣图片URL | 1967-05-30 | 《百年孤独》是哥伦比亚作家加西亚·马尔克斯的代表作... |
| 活着 | 豆瓣图片URL | 1993-01-01 | 《活着》讲述了农村人福贵悲惨的人生遭遇... |
| 围城 | 豆瓣图片URL | 1947-01-01 | 《围城》是钱钟书所著的长篇讽刺小说... |
| 红楼梦 | 豆瓣图片URL | 1791-01-01 | 《红楼梦》是中国古代章回体长篇小说... |
| 1984 | 豆瓣图片URL | 1949-06-08 | 《1984》是英国作家乔治·奥威尔创作的一部反乌托邦小说... |
