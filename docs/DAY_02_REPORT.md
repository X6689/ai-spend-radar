# AI Spend Radar Day 2 执行报告

日期：2026-07-10

## Day 2 目标

把 Day 1 Calculator 变成可以公开分享、解释分析价值并收集 Free Audit 产品研究意向的测试产品，不接 Gmail、发票、银行、支付或 AI API。

## 实际完成内容

- 新增 `/audit` 和 `/privacy`
- 调整 Calculator 结果顺序与解释，不改金额算法
- 新增 Copy Summary 和 Start Free Audit
- 首页新增 3 个明确标注为 Example 的场景
- 新增可配置 endpoint、timeout、fallback 和统一 analytics event 接口
- 新增 10 项零依赖计算测试
- 完成 Git、GitHub、GitHub Pages、双视口和公开 URL QA

## `/audit`

- 包含姓名、email、角色、订阅数、月支出、用途、问题、重要结果、可选工具列表和联系许可
- 明确为 product research / early access
- 不要求发票、Gmail、银行卡或银行信息
- 明确禁止密码、完整卡号、银行凭证、API key 和其他敏感内容
- 无 endpoint 时显示“未上传”，提供 mailto 和 Copy Audit Request

## Calculator UX 与 Copy Summary

结果顺序为：Monthly、Annualized、Potential savings、Possible overlaps、Cut List、Category、Most expensive。

Copy Summary 包含订阅数、月支出、年支出、潜在节省、overlap 类别和前三条 cut-list 建议；不包含任何 project notes。浏览器读取验证的 Example 文本为：8 subscriptions、$187/月、$2,244/年、$65 潜在节省、AI Chat overlap。

## Example 场景

- Example 1：Solo AI Creator
- Example 2：Indie Hacker
- Example 3：Small AI Team

所有 stack size 和金额均标注为 Example / Estimated，没有头像、评价、Logo 或真实客户叙事。

## Analytics event 层

已定义：`landing_viewed`、`calculator_opened`、`example_stack_loaded`、`subscription_added`、`subscription_removed`、`overlap_detected`、`cut_list_viewed`、`csv_exported`、`summary_copied`、`audit_started`、`audit_submitted`。

## Git 与部署状态

- Git：已初始化，`main` 已推送
- GitHub：[https://github.com/X6689/ai-spend-radar](https://github.com/X6689/ai-spend-radar)
- GitHub Pages：[https://x6689.github.io/ai-spend-radar/](https://x6689.github.io/ai-spend-radar/)
- GitHub Pages workflow：lint、10 项测试、build 和 deploy 均成功
- Vercel：未部署；CLI 无现有凭据，登录流程需要用户授权且本机字符编码导致 CLI 登录中断
- 实际方案：使用已登录的 GitHub 免费 Pages 部署，没有创建付费资源

## 计算测试

`npm run test:spend` 通过 10/10：

1. $20 monthly → $20/月、$240/年
2. $120 annual → $10/月、$120/年
3. $99 annual → $8.25/月、$99/年
4. ChatGPT + Claude → AI Chat overlap
5. Cursor + Windsurf → AI Coding overlap
6. Not Used $20 → 至少 $20 潜在节省
7. Essential → 0 潜在节省
8. 空列表 → 0 且无 NaN/Infinity
9. 负数与 NaN → 修正为 0
10. 超大金额 → 格式化与 CSV 正常

## QA 结果

- 本地和公开的 `/`、`/calculator`、`/audit`、`/privacy` 均返回 200
- 公开 Calculator 可加载 $187 Example、AI Chat overlap 和 8 条 localStorage
- Copy Summary 显示成功反馈，复制文本不含 project notes
- CSV 成功导出到 `outputs\exports\day02\ai-spend-radar.csv`
- 空 Audit 被必填校验拦截；完整 Audit 在无 endpoint 时进入明确 fallback
- Copy Audit Request 成功
- 390px 下 Calculator 和 Audit 的 `scrollWidth` 均为 390px
- 未发现 hydration overlay、NaN、Infinity 或服务端错误日志
- Chrome 自动化已执行；Windows 环境无法直接运行 Safari，使用的表单、localStorage、fetch 和 clipboard fallback 均为标准 Web API

## 验证结果

- `npm run lint`：通过
- `npm run test:spend`：10/10 通过
- `npm run build`：通过
- GitHub Actions 静态导出：通过
- 本地静态导出包含 4 个目标页面 HTML

## 截图路径

- `E:\AI_Spend_Radar\outputs\screenshots\day02\home-desktop.png`
- `E:\AI_Spend_Radar\outputs\screenshots\day02\calculator-results-desktop.png`
- `E:\AI_Spend_Radar\outputs\screenshots\day02\calculator-mobile.png`
- `E:\AI_Spend_Radar\outputs\screenshots\day02\audit-desktop.png`
- `E:\AI_Spend_Radar\outputs\screenshots\day02\audit-mobile.png`

## 已知限制

- 未配置真实 feedback endpoint，公开 Audit 使用 mailto / copy fallback
- overlap 规则只覆盖有限的常见工具名
- Calculator 数据只存在当前浏览器
- GitHub Actions 提示部分官方 Action 仍以旧 Node runtime 声明运行，但平台强制使用 Node 24，本次未影响构建

## Day 3 建议

1. 邀请 5 名拥有至少 3 个 AI 订阅的用户完成 Calculator 与 Audit。
2. 记录 Monthly、Overlap、Cut List 的价值排序与可信度疑问。
3. 只修复一个最影响完成率或建议可信度的问题。
