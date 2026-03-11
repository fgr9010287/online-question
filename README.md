# 在线刷题小程序

微信小程序答题应用，支持分类刷题、模拟考试、错题本、收藏夹、学习打卡、答题报告等功能。

后端采用 Express + MongoDB，通过 Docker Compose 一键部署。

## 功能概览

| 模块 | 功能 |
|------|------|
| 首页 | 学习统计总览、每日打卡、最近考试记录 |
| 题库 | 按分类浏览题目、顺序练习、支持单选/多选/判断三种题型 |
| 考试 | 随机组卷、计时答题、交卷评分、查看错题 |
| 我的 | 答题报告（7天趋势+分类表现）、错题本、收藏夹 |
| 管理 | 管理员设置、Excel 批量导入题目、分类/题目删除 |

## 技术栈

**前端**：微信小程序（原生开发，自定义 TabBar）

**后端**：Node.js + Express + Mongoose

**数据库**：MongoDB 6.0

**部署**：Docker + Docker Compose

**鉴权**：wx.login → code2session → JWT Token

## 项目结构

```
├── miniprogram/                # 小程序前端
│   ├── app.js                  # 应用入口（登录逻辑）
│   ├── app.json                # 页面路由配置
│   ├── utils/
│   │   ├── cloud.js            # API 调用封装（唯一与后端通信的文件）
│   │   └── util.js             # 工具函数
│   ├── components/             # 公共组件
│   │   ├── question-card/      # 题目卡片
│   │   ├── option-item/        # 选项组件
│   │   ├── progress-bar/       # 进度条
│   │   └── stats-card/         # 统计卡片
│   ├── custom-tab-bar/         # 自定义底部导航
│   ├── pages/
│   │   ├── index/              # 首页（统计+打卡）
│   │   ├── question/           # 题库分类列表
│   │   ├── practice/           # 刷题练习
│   │   ├── exam/               # 考试入口
│   │   ├── testing/            # 答题中
│   │   ├── result/             # 考试结果
│   │   ├── profile/            # 个人中心
│   │   ├── report/             # 答题报告
│   │   ├── wrong/              # 错题本
│   │   ├── favorites/          # 收藏夹
│   │   ├── admin/              # 管理后台
│   │   ├── admin-questions/    # 题目管理
│   │   └── import/             # Excel 导入
│   ├── images/                 # 图标资源
│   └── styles/                 # 公共样式
│
├── server/                     # 后端服务
│   ├── app.js                  # Express 入口
│   ├── config/index.js         # 环境配置
│   ├── middleware/
│   │   ├── auth.js             # JWT 鉴权
│   │   └── requireAdmin.js     # 管理员权限校验
│   ├── models/                 # Mongoose 数据模型（8个）
│   ├── routes/                 # API 路由（10个模块）
│   ├── utils/wechat.js         # 微信 code2session
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env.example            # 环境变量模板
│   └── .env.production         # 生产环境配置模板
│
├── 题库模板.csv                 # Excel 导入模板
└── project.config.json         # 微信开发者工具配置
```

## 本地开发

### 前置要求

- [Node.js](https://nodejs.org/) 18+
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### 1. 启动后端

```bash
cd server

# 安装依赖
npm install

# 启动 MongoDB（Docker）
docker compose up mongo -d

# 启动开发服务器（支持热重载）
npm run dev
```

服务启动后访问 http://localhost:3000 可看到 API 信息。

### 2. 启动前端

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram/` 目录
3. 在 `miniprogram/utils/cloud.js` 中确认配置：

```javascript
const BASE_URL = ENV.dev    // 本地开发使用 ENV.dev
const DEV_USER = 'user1'    // 切换测试用户：改为 'user2'、'user3' 等
```

### 3. 导入题目

准备 Excel 文件（.xlsx），格式如下：

| 分类 | 题型 | 题干 | 选项A | 选项B | 选项C | 选项D | 答案 | 解析 |
|------|------|------|-------|-------|-------|-------|------|------|
| 数学 | 单选 | 1+1=? | 1 | 2 | 3 | 4 | B | 基础加法 |
| 语文 | 多选 | 以下哪些是动词？ | 跑 | 红 | 吃 | 大 | AC | 跑和吃是动词 |
| 常识 | 判断 | 地球是圆的 | | | | | A | A=正确，B=错误 |

**题型说明**：包含"多"字识别为多选，包含"判"字识别为判断，其余为单选。

**导入方式**：在小程序中进入 管理后台 → 导入题目，上传 Excel 文件。

### 4. 设置管理员

在小程序 "我的" 页面进入管理后台，输入管理员密码（默认 `admin`，可在 `.env` 中修改 `ADMIN_PASSWORD`）。

## 生产部署

### 方式一：Docker Compose 一键部署（推荐）

#### 1. 准备服务器

在云服务器上安装 Docker 和 Docker Compose。

#### 2. 上传项目

```bash
# 将 server/ 目录上传到服务器
scp -r server/ user@your-server:/opt/quiz-server/
```

#### 3. 配置环境变量

```bash
cd /opt/quiz-server
cp .env.production .env
```

编辑 `.env`，填入实际配置：

```ini
PORT=3000
MONGO_URI=mongodb://mongo:27017/quiz
JWT_SECRET=替换为随机长字符串
ADMIN_PASSWORD=替换为你的管理员密码
WX_APPID=你的小程序AppID
WX_SECRET=你的小程序AppSecret
```

> `WX_APPID` 和 `WX_SECRET` 从 [微信公众平台](https://mp.weixin.qq.com/) → 开发管理 → 开发设置 中获取。

#### 4. 启动服务

```bash
docker compose up -d
```

服务将在 3000 端口运行，MongoDB 数据持久化到 Docker volume。

#### 5. 配置 HTTPS 反向代理

微信小程序要求 HTTPS，推荐使用 Nginx 反向代理：

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate     /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location /api/ {
        proxy_pass http://127.0.0.1:3000/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 6. 配置小程序前端

修改 `miniprogram/utils/cloud.js`：

```javascript
const ENV = {
  dev: 'http://localhost:3000/api',
  prod: 'https://your-domain.com/api'   // 替换为你的域名
}
const BASE_URL = ENV.prod               // 切换到生产环境
```

#### 7. 微信公众平台配置

在 [微信公众平台](https://mp.weixin.qq.com/) → 开发管理 → 开发设置 → 服务器域名，添加：

- **request 合法域名**：`https://your-domain.com`

### 方式二：直接部署（不使用 Docker）

#### 1. 安装 MongoDB

在服务器上安装 MongoDB 6.0，确保服务正常运行。

#### 2. 安装依赖并启动

```bash
cd server
npm install --production
```

创建 `.env` 文件：

```ini
PORT=3000
MONGO_URI=mongodb://localhost:27017/quiz
JWT_SECRET=替换为随机长字符串
ADMIN_PASSWORD=替换为你的管理员密码
WX_APPID=你的小程序AppID
WX_SECRET=你的小程序AppSecret
```

使用 PM2 管理进程：

```bash
npm install -g pm2
pm2 start app.js --name quiz-server
pm2 save
pm2 startup
```

## API 接口

所有接口以 `/api` 为前缀，除登录外均需携带 `Authorization: Bearer <token>` 请求头。

### 鉴权

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 微信登录，{ code } → { token } |

### 题库

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/categories` | 获取分类列表 |
| GET | `/api/questions?categoryId=&page=&pageSize=` | 分页查询题目 |
| GET | `/api/questions/random?categoryId=&count=` | 随机抽题 |

### 答题 & 考试

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/answers` | 提交单题答案 |
| POST | `/api/exams` | 提交考试（自动写入错题本） |

### 统计

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/stats/overview` | 总览（答题数、正确率、错题数等） |
| GET | `/api/stats/category/:categoryId` | 分类统计 |
| GET | `/api/stats/report` | 答题报告（7天趋势+分类表现） |

### 错题 & 收藏

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/wrong-questions` | 错题列表 |
| POST | `/api/wrong-questions/:questionId/mastered` | 标记已掌握 |
| POST | `/api/favorites` | 添加收藏 |
| DELETE | `/api/favorites/:questionId` | 取消收藏 |
| GET | `/api/favorites` | 收藏列表 |

### 打卡

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/checkin` | 每日打卡 |
| GET | `/api/checkin/status` | 打卡状态（连续天数等） |

### 管理员

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/admin/check` | 检查管理员身份 |
| POST | `/api/admin/set` | 设置管理员（需密码） |
| DELETE | `/api/admin/categories/:id` | 删除分类（连带删除题目） |
| DELETE | `/api/admin/questions/:id` | 删除题目 |
| GET | `/api/admin/stats` | 管理统计 |
| POST | `/api/import/excel` | Excel 批量导入题目（管理员） |

## 环境变量说明

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | 服务端口 | 3000 |
| `MONGO_URI` | MongoDB 连接地址 | mongodb://localhost:27017/quiz |
| `JWT_SECRET` | JWT 签名密钥 | quiz_app_dev_secret |
| `ADMIN_PASSWORD` | 管理员设置密码 | admin |
| `WX_APPID` | 微信小程序 AppID | 空（开发模式） |
| `WX_SECRET` | 微信小程序 AppSecret | 空（开发模式） |

> 当 `WX_APPID` 和 `WX_SECRET` 未配置时，服务端自动进入开发模式，使用 `dev_用户名` 作为 openid，无需真实微信登录。

## 常用运维命令

```bash
# 查看服务日志
docker compose logs -f server

# 重启服务
docker compose restart server

# 进入 MongoDB 交互式终端
docker exec -it server-mongo-1 mongosh quiz

# 查看数据库统计
docker exec server-mongo-1 mongosh quiz --eval "db.stats()"

# 清空所有数据（谨慎操作）
docker exec server-mongo-1 mongosh quiz --eval "
  db.getCollectionNames().forEach(c => db[c].deleteMany({}))
"

# 备份数据库
docker exec server-mongo-1 mongodump --db quiz --archive > backup.archive

# 恢复数据库
docker exec -i server-mongo-1 mongorestore --archive < backup.archive
```
