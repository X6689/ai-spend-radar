# AI Spend Radar Day 1 执行报告

日期：2026-07-10

## 今天完成了什么

- 在 `E:\AI_Spend_Radar` 创建 Next.js + TypeScript 项目骨架
- 完成英文 Landing Page
- 完成 `/calculator` 订阅成本计算器
- 完成订阅新增、编辑和删除
- 完成月付、年付和 USD 金额换算
- 完成实时汇总、类别成本、重叠检测和 Cut List
- 完成 localStorage、Clear All 和 CSV 导出
- 完成桌面与 390px 手机视口 QA

## 已可用功能

- 首页和 Calculator 均可打开
- 示例栈包含 ChatGPT Plus、Claude Pro、Cursor Pro、Midjourney、Runway、ElevenLabs、Zapier 和 Vercel Pro
- 示例栈总额为 `$187.00/月`、`$2,244.00/年`
- Vercel Pro 的 `$240/年` 正确换算为 `$20/月`
- ChatGPT Plus 与 Claude Pro 触发 AI Chat overlap 提醒
- Not Used、Rarely Used、Essential、Active 和 overlap 均可生成对应建议
- CSV 包含 8 个要求字段并可成功下载
- 刷新页面后 localStorage 数据仍保留
- 手机端无横向滚动

## 本次未做

- Gmail OAuth、邮箱账单读取和发票解析
- 银行账户或银行卡连接
- OpenAI 或其他模型 API
- 登录、团队权限、支付和真实审计订单
- 自动取消订阅或带有确定性结论的财务建议

## 问题与处理

1. React 19 lint 不允许 effect 主体同步恢复 localStorage 后立即 setState。改为浏览器异步任务恢复数据，避免级联渲染并通过 lint。
2. 计算器数据量在手机端较长。编辑器使用响应式卡片，Cut List 在桌面用表格、手机用卡片，390px 下未出现横向溢出。
3. 浏览器导出测试可能默认写入系统下载目录。QA 时通过浏览器下载设置将 CSV 明确写入 `E:\AI_Spend_Radar\outputs\exports`。
4. `npm audit --omit=dev` 报告 Next.js 内置 PostCSS 的 2 个 moderate 告警。自动修复会将 Next.js 破坏性降级到 9.3.3，因此 Day 1 未执行 `--force`；后续等待稳定版上游修复并复测。

## 验证结果

- `npm run lint`：通过
- `npm run build`：通过
- 静态路由：`/`、`/calculator`
- HTTP 页面检查：两个路由均返回 200
- 新增后订阅数：8 → 9；删除后：9 → 8
- 年付编辑测试：ChatGPT Plus 改为 `$120/年` 后，月均为 `$10`，总额变为 `$177/月`
- localStorage 刷新测试：8 条数据、`Annual` 和 `$120` 原始金额均保留
- Clear All：双确认后 localStorage 为 0 条并显示空状态
- CSV：成功生成 8 行订阅数据，字段和建议正确
- 手机视口：390px；`scrollWidth` 与视口宽度均为 390px

## 本地访问地址

- 首页：[http://127.0.0.1:3001](http://127.0.0.1:3001)
- Calculator：[http://127.0.0.1:3001/calculator](http://127.0.0.1:3001/calculator)

## 截图与导出

- `E:\AI_Spend_Radar\outputs\screenshots\home-desktop.png`
- `E:\AI_Spend_Radar\outputs\screenshots\calculator-example-desktop.png`
- `E:\AI_Spend_Radar\outputs\screenshots\calculator-mobile.png`
- `E:\AI_Spend_Radar\outputs\exports\ai-spend-radar.csv`

## Day 2 建议

1. 访谈 5 名拥有至少 3 个付费 AI 订阅的用户。
2. 验证用户能否准确填写 billing cycle 与 usage status。
3. 对比总成本、overlap 和 cut list 三块的真实价值排序。
