# PowlShaw（破晓）

破晓（PowlShaw）文学社团与写作组档案站：集门廊、外刊阅读、赛事盲审、共读批注、设定馆藏与作品集编排于一体的独立文学站点。

> 旧版 `0.3.0`（Hono + Vercel Blob）已随 Phase 0 清空重建，当前主干基于 **V5.10.1 / V6.0 规格** 与双 `git worktree` 协同架构推进。

## 核心架构

- **运行时与框架**：Node.js 24 LTS、Next.js 16.4.5+（App Router + `cacheComponents` / `'use cache'` + `proxy.ts`）、React 19.3+、Tailwind CSS v4（`@theme inline`）
- **数据与检索**：Turso Cloud (`libSQL`) + Drizzle ORM（50 张表 + FTS5 全文检索）
- **对象存储**：Cloudflare R2 三私有桶（`staging` / `media` / `backups`）+ 加密 CAS 灾备与冷备节点
- **代码质量**：TypeScript 5.9、ESLint 9、Prettier 3、Vitest 4、Playwright

## 仓库结构

```text
apps/
  web/          # Next.js 16 主应用（门廊 / 外刊 / 电子书 / API 路由）
packages/
  contracts/    # 冻结共享契约（DTO、Zod Schema、cacheTag 与文案键白名单）
  db/           # Drizzle Schema（50 张表）、libSQL 客户端、迁移与 FTS5 辅助
docs/           # V5.10.1 / V6.0 规格文档与协同工单
scripts/        # 仓库级校验脚本（如 db-fk-check.mjs）
tests/          # Vitest 单元测试与回归测试
tools/          # 历史数据迁移工具
```

## 常用命令

前置要求：Node.js 24 LTS、pnpm 11.19。

```bash
# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev

# 生产构建
pnpm build

# 全仓统一门禁（格式化 + Lint + 类型检查 + Vitest + 外键检查）
pnpm verify
```

## 协同规范

多代理协同与 `git worktree` 写权边界约定见 [`AGENTS.md`](AGENTS.md)。
