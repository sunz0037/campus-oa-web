# 校园 OA · 数字教工书桌 (Spatial Bento OS) V4.5.2

纯前端工作台，使用 React + TypeScript + Vite。全部数据来自 `src/mocks/` 与内存服务层 `src/services/localApi.ts`，不请求后台接口。

## 本地运行

```bash
npm install
npm run build
npm run dev
```

## 能力范围

- 三套时段主题挂载于 `document.body[data-theme]`
- 6 类教职工角色切换，导航 / 小组件 / 默认 4×5 书桌联动
- 24 个 Bento 小组件与自定义组件库
- 校园名录、寄宿/走读、宿舍管理、学生 360° 档案
- 晨检请假、课表调代课、考务成绩、成长报告、学籍异动、公文通知、家校分享、系统审计

后续对接 `campus-oa-server` 时，只需替换 `localApi` 的实现，页面层无需改数据契约。
