# AI Spend Radar 部署说明

## 当前公开部署

- GitHub 仓库：[https://github.com/X6689/ai-spend-radar](https://github.com/X6689/ai-spend-radar)
- GitHub Pages：[https://x6689.github.io/ai-spend-radar/](https://x6689.github.io/ai-spend-radar/)
- 自动部署：`.github/workflows/deploy-pages.yml`

当前生产站点使用 GitHub Pages。Actions 环境中 `next.config.ts` 会启用静态导出和 `/ai-spend-radar` base path，本地开发与 `next start` 不受影响。

## 推荐平台

当前使用 GitHub Pages 免费部署。Calculator 继续使用 localStorage；Audit 持久化推荐 Supabase Free 和 insert-only RLS policy。

## 推送到 GitHub

首次推送：

```powershell
cd E:\AI_Spend_Radar
git init -b main
git add .
git commit -m "Complete AI Spend Radar Day 2 validation MVP"
gh repo create ai-spend-radar --public --source . --remote origin --push
```

后续更新：

```powershell
git add .
git commit -m "Describe the change"
git push
```

## Vercel 部署

Vercel 当前未登录，以下步骤需要用户自行完成授权，仅作为可选迁移方案。

无需全局安装 CLI：

```powershell
cd E:\AI_Spend_Radar
npx vercel
```

首次部署保留以下设置：

- Framework Preset：Next.js
- Install Command：`npm install` 或 `npm ci`
- Build Command：`npm run build`
- Output Directory：留空，使用 Next.js 默认输出
- Root Directory：项目根目录

确认 Preview 后再发布 Production：

```powershell
npx vercel --prod
```

也可以在 Vercel Dashboard 选择 `Import Git Repository` 并使用相同设置。

## 环境变量

必需变量：

```text
NEXT_PUBLIC_FEEDBACK_ENDPOINT=
NEXT_PUBLIC_FEEDBACK_API_KEY=
```

在 Supabase SQL Editor 执行 `supabase/schema.sql`，endpoint 使用 `https://PROJECT.supabase.co/rest/v1/ai_spend_radar_submissions`，API key 使用 anon key。两项都会进入浏览器，绝不能配置 service-role key。RLS 只允许匿名 insert。留空或失败时显示 Copy fallback。

Calculator 的 localStorage 不需要环境变量，也不会被服务端读取。

## 自定义域名

1. 在 Vercel 项目中打开 Settings → Domains。
2. 添加已拥有的域名，不在此流程中购买新域名。
3. 按提示添加 DNS 记录并等待 HTTPS 生效。
4. 将新域名加入 feedback endpoint 的 CORS 来源。

## 部署失败排查

1. 本地运行 `npm ci`、`npm run lint`、`npm run test:spend`、`npm run build`。
2. 建议平台 Node.js 使用 20 或 22。
3. 确认使用 Supabase anon key，而不是 service-role key。
4. 检查浏览器控制台中的 endpoint CORS 和网络错误。
5. 确认 localStorage 只在 Client Component 中读取。
6. Audit 端点失败时应出现 fallback，而不是假成功。

## 回滚

- Vercel Dashboard：Deployments → 选择已验证版本 → Promote to Production。
- Git：执行 `git revert <commit>` 后 `git push` 触发新部署。
- 不使用 `git reset --hard` 覆盖已推送历史。

## 发布前检查

- `.env.local`、`.next`、`node_modules` 和 `outputs` 未提交
- `/`、`/calculator`、`/audit`、`/privacy` 返回 200
- Calculator 的 10 项测试、Copy Summary、CSV 和 localStorage 正常
- 成功提交后在数据库回读记录；失败时明确显示 fallback
