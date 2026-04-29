# Order App · 餐厅在线点餐系统

支持 **微信小程序** 与 **Web (H5)**，外加独立的 **商家后台**。

## 技术栈

- **跨端用户端**：Taro 3 + React 18 + TypeScript（一套代码同时编译到微信小程序与 H5）
- **商家后台**：Vite + React 18 + Ant Design 5
- **后端**：NestJS 10 + TypeScript（统一 `{ code, message, data }` 返回 + 全局异常过滤）
- **数据库**：Prisma ORM；MVP 阶段 SQLite，后续切 PostgreSQL（改 `provider` 与 `DATABASE_URL` 即可）
- **包管理**：pnpm workspace（monorepo）
- **共享类型**：`@order-app/shared` package

## 目录结构

```
order_app/
├── apps/
│   ├── client/      # Taro 用户端（小程序 + H5）
│   ├── admin/       # Vite + React 商家后台
│   └── server/      # NestJS 后端 API
├── packages/
│   └── shared/      # 跨端共享类型与常量
├── prisma/
│   └── schema.prisma
├── .env.example
├── pnpm-workspace.yaml
└── package.json
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 初始化环境变量

```bash
cp .env.example .env
# 同时把 .env 复制到 apps/server/.env（NestJS ConfigModule 会读它）
cp .env.example apps/server/.env
```

### 3. 初始化数据库（SQLite）

```bash
pnpm prisma:generate
pnpm prisma:migrate
```

### 4. 启动开发服务

| 模块 | 命令 | 默认地址 |
|---|---|---|
| 后端 API | `pnpm dev:server` | http://localhost:3000 |
| 用户端 H5 | `pnpm dev:client:h5` | Taro 终端会打印地址 |
| 用户端微信小程序 | `pnpm dev:client:weapp` | 需用微信开发者工具打开 `apps/client/dist` |
| 商家后台 | `pnpm dev:admin` | http://localhost:5173 |

健康检查：`GET http://localhost:3000/health`

## 切换到 PostgreSQL

1. `prisma/schema.prisma` 中 `provider` 改为 `"postgresql"`
2. `.env` 中 `DATABASE_URL` 改为 `postgresql://user:password@localhost:5432/order_app`
3. `pnpm prisma:migrate` 重新生成迁移

## API 概览

所有响应统一为 `{ code, message, data }`。需要鉴权的接口在 Header 加 `Authorization: Bearer <token>`。

### 认证
| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/auth/login` | 顾客手机号登录（MVP 免验证码） |
| POST | `/auth/admin/login` | 商家登录（默认账号 `admin` / 密码 `admin123`，由 seed 创建） |
| GET | `/auth/me` | 当前登录用户 |

### 分类
| 方法 | 路径 | 权限 |
|---|---|---|
| GET | `/categories` | 公开 |
| POST/PATCH/DELETE | `/categories[/:id]` | ADMIN |

### 商品
| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/products?categoryId=&keyword=&featured=true&sort=sales&page=&pageSize=` | 列表 |
| GET | `/products/:id` | 详情（含规格） |
| POST/PATCH/DELETE | `/products[/:id]` | ADMIN |

### 订单（顾客端）
| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/orders` | 下单（服务端二次计价） |
| GET | `/orders` | 我的订单列表 |
| GET | `/orders/:id` | 订单详情 |
| POST | `/orders/:id/pay` | 模拟支付（推进到 PREPARING） |
| POST | `/orders/:id/cancel` | 取消（仅 PENDING_PAYMENT 可取消） |

### 订单（商家端）
| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/admin/orders` | 全店订单列表（按状态/时间筛选） |
| GET | `/admin/orders/stats?range=day\|week\|month` | 营收统计 |
| PATCH | `/admin/orders/:id/status` | 订单状态流转（带状态机校验） |

### 店铺
| 方法 | 路径 | 权限 |
|---|---|---|
| GET | `/store` | 公开 |
| PATCH | `/store` | ADMIN |

## 阶段进度

- [x] **Phase 1** — 项目初始化（脚手架、目录结构、统一返回拦截器）
- [x] **Phase 2** — 后端核心 API（Prisma 模型 + 商品/订单/认证 + 种子数据）
- [x] **Phase 3** — 用户端页面（首页、详情、购物车、下单、订单）
- [x] **Phase 4** — 商家后台（登录、商品管理、订单管理、统计、店铺设置）
- [ ] **Phase 5** — 联调与完善
