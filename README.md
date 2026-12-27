# 李沛轩个人博客（Next.js 版）

基于 Next.js + Supabase 的个人博客，从 Django 版 1:1 迁移而来。视觉、交互、数据完全一致。

## 技术栈

- **框架**：Next.js 15（App Router）
- **数据库**：Supabase（PostgreSQL，含认证）
- **部署**：Vercel（连接 GitHub 自动部署）
- **公式**：MathJax（本地 vendor，不走 CDN）

## 本地运行

```bash
npm install
cp .env.local.example .env.local   # 填入你的 Supabase URL 和 anon key
npm run dev                        # 开发模式 http://localhost:3000
```

生产模式：

```bash
npm run build
npm start
```

## 环境变量

在 `.env.local`（本地）或 Vercel 项目设置里配置：

```
NEXT_PUBLIC_SUPABASE_URL=你的 Supabase 项目 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的 anon key
```

> 没有配置 Supabase 时，站点会自动回退到 `lib/seed-data.json` 里的种子数据（本地预览用），但留言板、登录、写文章功能不可用。

## 数据库

建表和种子数据 SQL 在 `supabase-schema.sql`。首次部署时在 Supabase 的 SQL Editor 里运行一次即可。

表结构：
- `categories` 分类
- `posts` 文章
- `educations` 教育经历
- `photos` 照片
- `messages` 留言

## 部署到 Vercel

1. 把本仓库推到 GitHub；
2. 在 Vercel 里 **Import Project** 选择这个仓库；
3. 框架自动识别 Next.js；
4. 在 **Environment Variables** 里填 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`；
5. 点击 **Deploy**。

以后每次 `git push`，Vercel 会自动重新构建上线。

## 修改内容

- **改文章 / 照片 / 教育**：在 Supabase 后台（Table Editor）直接改，或通过博客登录后写文章；
- **改样式 / 加功能**：改代码后 `git push`，Vercel 自动更新。
