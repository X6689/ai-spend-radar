# AI Spend Radar

AI Spend Radar 是一个 30 天产品验证项目，定位是：**Track your AI tool subscriptions before they eat your profit.**

Day 2 版本已经可以公开使用 Calculator、复制聚合摘要、导出 CSV，并提交免费的 AI Stack Review 产品研究意向。所有公开页面使用英文，场景和金额均明确标注为 Example 或 Estimated。

- 公开站点：[https://x6689.github.io/ai-spend-radar/](https://x6689.github.io/ai-spend-radar/)
- GitHub：[https://github.com/X6689/ai-spend-radar](https://github.com/X6689/ai-spend-radar)

## 当前功能

- 英文 Landing Page、$167/月 Example stack 和 3 个 Example 用户场景
- `/calculator`：订阅增删改、月付/年付换算、localStorage 和 Clear All
- 结果顺序：Monthly、Annualized、Potential savings、Overlaps、Cut List、Category、Most expensive
- Copy Summary，不包含 project notes
- CSV 导出
- `/audit`：Free Audit 产品研究表单
- `/privacy`：与当前 MVP 行为一致的隐私说明
- 可配置 `NEXT_PUBLIC_FEEDBACK_ENDPOINT` POST JSON 提交
- 未配置 endpoint 时提供 mailto 与 Copy Audit Request fallback
- 轻量 analytics event 接口
- 零依赖 Node 计算测试脚本

## 技术栈

- Next.js 16、React 19、TypeScript strict mode
- Tailwind CSS 4
- localStorage
- Lucide React
- ESLint
- Node 原生 assert 测试

没有登录、支付、Gmail、发票解析、银行连接、自动取消订阅或 AI API。

## 本地运行

```powershell
cd E:\AI_Spend_Radar
npm install
Copy-Item .env.example .env.local
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。与 Clip2Map 同时运行时可使用：

```powershell
npm run dev -- --port 3001
```

生产检查：

```powershell
npm run lint
npm run test:spend
npm run build
```

## 环境变量

```text
NEXT_PUBLIC_FEEDBACK_ENDPOINT=
```

该变量会暴露给浏览器，只能填写无需秘密密钥的公开接收端点。接收端需要允许站点来源的 CORS，并接受 `POST` JSON。

## 页面路由

| 路由 | 用途 |
| --- | --- |
| `/` | Landing Page、Example stack 和 Example 场景 |
| `/calculator` | 本地订阅成本计算器与分析结果 |
| `/audit` | Free AI Stack Review 产品研究表单 |
| `/privacy` | Calculator 和 Audit 数据说明 |

## 目录结构

```text
src/
  app/                      页面路由
  components/               Calculator、Audit、导航与 Footer
  lib/spend.ts              金额、overlap、cut list 和 CSV 纯函数
  lib/analytics.ts          轻量事件接口
  lib/feedback.ts           endpoint、timeout、mailto 与复制能力
scripts/test-spend.mjs      10 项可重复计算测试
docs/
  DAY_01_REPORT.md
  DAY_02_REPORT.md
  30_DAY_PLAN.md
  DEPLOYMENT.md
outputs/                    本地 QA 产物，不提交到 Git
```

## 计算与隐私边界

- Annual 输入金额除以 12 计算月均
- Potential savings 只是一组保守的规则估算
- Calculator 数据只保存在当前浏览器
- Audit 只收集高层信息，不要求发票、Gmail、银行卡或银行凭证
- 产品不会自动取消订阅

## 当前限制

- 只使用 USD
- overlap 检测依赖有限的本地工具名称规则
- 清理浏览器数据会删除 localStorage 内容
- 未配置 endpoint 时 Audit 不会自动上传
- analytics 尚未连接第三方平台

## 部署

部署准备和回滚步骤见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 下一步

Day 3 建议只做真实用户测试：

1. 邀请 5 名拥有至少 3 个 AI 订阅的用户完成 Calculator 和 Audit 任务。
2. 比较 Monthly、Overlap、Cut List 三类结果的价值排序。
3. 根据观察只修复一个最影响完成率或可信度的问题。
