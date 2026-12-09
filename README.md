# TREK for Dopame OS

中文 | [English](README.en.md)

> 状态：迁移完成，待主办方验收。用 acdev 1.2.3-ces.7（主办方 12/08 起使用的 CES 版）打包通过（`acdev check`、`acdev build`），15 个端到端测试在真实运行时里连续跑两遍，全部通过（见「端到端测试」）。

把 [TREK](https://github.com/liketrek/TREK) 做成 Dopame 应用。TREK 是自托管的旅行规划工具：新建行程、按天排地点、记预订和预算、列行李清单，几个人（或两个窗口）同时编辑，改动实时互相可见。这里跑的是 TREK 原来的整个服务（NestJS + MikroORM），不是重写：数据存在这台电脑上，不用联网注册，也不用 Docker。

## 原项目

| 项 | 内容 |
|---|---|
| 项目 | TREK，自托管协作旅行规划 |
| 版本 | [`v5.2.2`](https://github.com/liketrek/TREK/releases/tag/v5.2.2)，提交 `a4446f16` |
| 子模块 | `upstream/` 指向上面这个提交，没有改动；改动都在 `patches/` 里 |
| 许可证 | AGPL-3.0（见 `LICENSE`，原样复制自 TREK）。本仓库的补丁、页面脚本和测试按同一许可证发布 |

## 怎么装

```sh
git clone --recursive https://github.com/0x00-Migration/app-trek-Yyuan-J.git
cd app-trek-Yyuan-J
bun install --frozen-lockfile
acdev build          # 打出 .acde/，不用联网，不用 Node.js
acdev install        # 装进 Dopame OS
```

打开应用就能用，不用补依赖、改配置或敲命令。第一次打开时页面要你「创建管理员账户」：填的第一个账户就是管理员，没有预置的随机密码。

服务端和页面已经构建好放在 `trek/` 和 `web/` 里（共约 60 MB），所以 `acdev build` 用不着 TREK 的源码。想从源码重新构建（要 Bun、Node.js、git 和网络装依赖，大约 8 分钟）：

```sh
node scripts/build.mjs          # upstream/ + patches/ → trek/ 和 web/
```

## 改了什么，为什么

### 应用的结构

| 部分 | 文件 | 做什么 |
|---|---|---|
| 页面 | `web/`（由 `scripts/build.mjs` 构建） | TREK 客户端（React + Vite）的构建结果，加上 `src/page/` 里的四个脚本。配置里是 `"public": "web"`、`"entry": "web/index.html"` |
| 服务 | `trek/server.cjs`（由 `scripts/build.mjs` 构建） | TREK 服务端和它用到的所有包，用 esbuild 打成一个文件（约 17 MB） |
| 服务的数据文件 | `trek/server/assets/` | 机场表、世界地图边界等服务运行时读的文件 |
| 后端入口 | `src/server.js` | 设好环境变量，让服务把数据写进 `ACDE_APP_DATA`，再启动 `trek/server.cjs` |
| SQLite 适配 | `src/shims/better-sqlite3.js` | 用 Bun 自带的 `bun:sqlite` 实现 TREK 用的 `better-sqlite3` 接口，打包时替换进去 |
| 等后端 | `src/page/dopame-boot.js` | 页面是静态文件，窗口一打开就显示；后端第一次要几秒起来（加载服务、建数据库）。构建时把 TREK 的入口脚本改成「待启动」，这个脚本等 `/api/health` 有回答再启动它，在那之前页面上写着「TREK 正在启动…」 |
| 总管能调用 | `src/page/dopame-actions.js` | 22 个 action，通过 `acde:actions` 回答 |
| 新功能 | `src/page/dopame-tools.js` | 每个行程页右上角（标签栏里）的「旅行工具箱」，四个新功能 |
| 共用逻辑 | `src/page/dopame-core.js` | 请求 TREK 的 REST 接口、四个新功能的算法、应用内确认对话框、外链和新窗口 |
| 动作清单 | `scripts/actions.mjs` | action 的名字、说明、参数只写在这一处，生成 `acde.config.jsonc` 里的 `actions` 和本文的动作表 |

页面是包里的静态文件，不是服务现场发的：Dopame 的页面只能加载包里的 ES 模块（后端发来的模块会报 `module … is not a local file`）。服务只回答 `/api`、`/ws`（WebSocket）、`/uploads` 和单页应用的深层链接。

### 补丁（`patches/`，按顺序打在 `upstream/` 上）

| 补丁 | 改了什么 | 为什么 |
|---|---|---|
| 0001 | 数据（数据库、密钥、上传、日志）放进 `TREK_DATA_ROOT`（应用的数据目录）；迁移和种子改成代码里的列表；不预置随机管理员；会话 cookie 一律带有效期 | 安装目录是只读的。服务原来在运行时扫描 `dist/db/migrations` 找 348 个迁移文件，打成一个文件后没有这个目录，所以由 `scripts/gen-lists.mjs` 生成一份列表。Docker 版把随机管理员密码打在日志里，窗口里没人看日志，改成第一个注册的账户当管理员（TREK 本来就是这样处理注册的）。网页视图在刷新页面时会丢掉没有有效期的 cookie，每次都得重新登录 |
| 0002 | 去掉 PWA（service worker、60 MB 的预缓存清单）；界面语言只留 7 种：en、zh、zh-TW、ja、de、fr、es | 运行时的网页没有 service worker。每种语言是 1.4 MB 的一块页面代码，28 种占了包的一半 |
| 0003 | 把登录用的 store 挂到 `window.__trekAuth` | 总管的 `sign_up`、`sign_in`、`sign_out` 通过它登录，和登录页点按钮是同一条路，窗口不用刷新就跟着变（刷新会丢掉测试会话的 cookie，也会打断下一个正在路上的 action） |
| 0004 | 不请求「新版本说明」通知 | 新版本说明是一张盖满窗口的大卡片，讲 TREK 项目的手机应用和捐赠，每次全新数据目录都会弹出来，挡住后面的页面。安全和维护通知照常获取 |
| 0005 | 原来用 `confirm()` 问的 5 件事（清空文件回收站、永久删除文件、清掉已打包的行李、移除旅程协作者、删除用户）改成页面里的确认对话框 | Dopame 的网页没有浏览器对话框，`confirm()` 立刻返回 false，这些按钮点了没反应 |
| 0006 | 给登录页的密码眼睛、行程聊天的表情和发送按钮加上名字 | 这三个图标按钮没有名字，总管和读屏软件只看到「button」 |
| 0007 | 地图的栅格回退图源改成向应用自己的服务器要图：`/dopame-tiles/{z}/{x}/{y}.png` | 运行时的网页直接读 OpenStreetMap 的图块会在读到一半时报「payload reached EOF」，图块读不完整，地图是一片灰；不再用 `tile.openstreetmap.de` |
| 0008 | 新的瓦片代理 `server/src/nest/platform/dopame-tiles.ts`，带磁盘缓存 | 应用的服务器带着合规的 User-Agent 去取 `tile.openstreetmap.org` 的图块，存到应用数据目录的 `tile-cache/` 下（检查 PNG 文件头），下次不用联网；失败回 502 |

### 随包带的程序和通信方式

| 部分 | 怎么带 | 通信 |
|---|---|---|
| 后端（Bun 运行，TREK 服务整个打成一个文件） | `backend.entry: "src/server.js"`，`backend.files: ["trek"]` | 服务 `listen(3000)`，运行时改成应用自己的套接字。页面用 `fetch` / XHR 访问 `/api/...`，用 WebSocket 连 `/ws` 收实时更新 |

不带别的程序，没有要现场安装的服务。内存：应用在 `acde.config.jsonc` 里设了 `heapMb: 1024`，沙箱内存上限是 4 × heapMb，即 4 GiB（FAQ Q19；不设时是 1 GiB）。数据库是 SQLite（`bun:sqlite`），文件在应用数据目录的 `data/travel.db`。

### 去掉了什么

- 服务运行时按需读取的 `wiki/`（应用内帮助页）没带，帮助页在有网络时从 GitHub 取。
- 地图的区域边界（Atlas 的二级行政区，28 MB）没带，世界地图（国家边界）还在。
- 读 PDF 订单的 AI 解析（`pdf-parse`，要 `DOMMatrix` 和原生画布）和 KItinerary 邮件解析需要的原生程序没带，这两项功能不可用，手动添加预订不受影响。
- 帮助页的视频和截图（`help-media`，约 120 MB）没带。

## 核心功能和验证步骤

1. **注册、登录**
   - 第一次打开，页面是「创建管理员账户」：填用户名、邮箱、密码 →「创建账户」，进入「我的旅行」。
   - 点右上角头像退出；再用邮箱和密码「登录」。
   - 验证：`/api/auth/me` 返回这个账户，角色是管理员。
2. **新建行程，在行程里添加地点**
   - 「我的旅行」点「新建旅行」，填标题 →「创建新旅行」，点行程卡片进入。
   - 左侧点「添加地点/活动」，填名称、纬度、经度 →「添加」。地点出现在地点列表和地图上。
   - 验证：`/api/trips/<id>/places` 里有这个地点和坐标。
3. **记录一条预订和一笔预算**
   - 行程里点「预订」→「手动添加」，填标题和预订码 →「添加」。
   - 点「费用」→「添加支出」，填名称和金额 →「添加支出」。
   - 验证：两个标签页里都能看到刚加的条目，预算合计更新。
4. **两个窗口同时编辑同一个行程，改动实时可见**
   - 窗口 A 打开行程。点右上角标签栏里的「旅行工具箱」，再点标题栏的「在新窗口打开」图标按钮（外框加箭头的线条图标）（总管也能调用 `open_trip_in_new_window`），第二个窗口自己打开同一个行程。
   - 在窗口 B 里添加一个地点或一笔支出。
   - 验证：窗口 A 不用刷新，几秒内（WebSocket）出现这个地点或支出，反过来也一样。

## 新功能

都在行程页右上角标签栏里的「旅行工具箱」里（四个标签页），有界面、总管能调用的 action 和端到端测试。

1. **预算红线**：给这次旅行定一个花费上限（行程币种）。显示已花费、剩余、占红线的百分比、各类别占比和每天平均可花多少；花到 80% 提醒，超过红线告警。另一个窗口（或总管）记了新支出，面板几秒内自己刷新。红线存在这个账户的设置里，两个窗口共用。
   - 验证：行程里记 800 元的支出 → 旅行工具箱 →「预算红线」填 1000 →「保存红线」：显示「已花费 800 / 1000 CNY (80%)」和黄色提醒；再记 400 元，显示「已经超过红线！」和「超出 200 CNY」。
   - action：`budget_guard`（只读，查看）、`set_budget_cap`（设置红线，会覆盖现有的红线）
2. **批量导入地点**：把备忘录、聊天记录里的地点清单整段粘贴进来，一次加完。每行「名称 | 纬度, 经度 | 第2天 | 备注」，后三项可省略、顺序随意；同名的地点自动跳过，坐标超范围的行单独指出。
   - 验证：旅行工具箱 →「批量导入地点」，粘贴 `浅草寺 | 35.7148, 139.7967 | 第1天`、`东京塔 | 35.6586, 139.7454 | day 2 | 傍晚去`、`上野公园` →「导入地点」：地点列表里出现 3 个地点，浅草寺排在第 1 天，东京塔排在第 2 天，备注是「傍晚去」。
   - action：`import_places`
3. **智能行李**：选出行类型（出境游、海岛度假、户外徒步、冬季出行、亲子游、商务出差），按行程天数生成行李清单（内衣袜子按天数算，一周以上按一周），已经在清单里的不重复添加，一键加入行程的行李清单。
   - 验证：5 天的行程 →「智能行李」勾选「出境游」和「户外徒步」：预览里有「护照（有效期 6 个月以上） × 1」「内衣裤 × 5」→「加入行李清单」：行程的「列表」里有这些物品；再看一次，预览显示「将添加 0」。
   - action：`suggest_packing`
4. **日程节奏体检**：每天的地点数、步行距离（按地点坐标算直线距离）、总时长（停留时间加步行 4.5 km/h），标出空闲的、过满的（超过 6 个地点）、过长的（超过 11 小时）、跨度大的（超过 30 公里）日子，以及同一天时间重叠的预订。每天给出一个更短的游览顺序（最近邻），点一下就改成这个顺序。
   - 验证：某天按「北、南、北、南」的顺序排 4 个地点 →「日程节奏体检」：这一天显示可少走多少公里 →「按最短路线排序」：地点顺序变成「北、北、南、南」，里程变短。
   - action：`check_day_pace`（只读，体检）、`optimize_day`（改成更短顺序，会替换这一天现有的顺序）

## 总管能调用（actions）

`acde.config.jsonc` 里声明了 22 个 action，页面用 `acde:actions` 回答。每个动作做的事和在窗口里点的一样：通过 TREK 自己的接口、用窗口当前登录的账户，所以窗口和另一个窗口都会马上显示结果。参数带 `*` 的必填；`tripId` 是 `list_trips` 给出的行程编号。

「会删改数据」一列写明哪些 action 会删除或覆盖已有的数据。标「是」的有 3 个：`delete_trip`（删除整个行程）、`set_budget_cap`（覆盖现有的预算红线）、`optimize_day`（替换某天现有的游览顺序）；它们在 `acde.config.jsonc` 里带 `"destructive": true`，总管调用时 Dopame 会先弹出系统确认框，由用户确认后才执行（FAQ Q22）。其余 action 只读或只新增，直接执行；`budget_guard` 和 `check_day_pace` 是只读的，改数据的部分各拆成了 `set_budget_cap` 和 `optimize_day`。

<!-- actions -->
| 动作名 | 作用 | 会删改数据 | 参数（* 必填） |
| --- | --- | --- | --- |
| `get_session` | 查看这个窗口当前登录的是谁（用户名、邮箱、角色），以及应用里是否已有账户。 | 否 | （无） |
| `sign_up` | 注册账户并登录。应用里的第一个账户自动成为管理员。 | 否 | `username`*、`email`*、`password`* |
| `sign_in` | 用邮箱和密码登录。 | 否 | `email`*、`password`* |
| `sign_out` | 退出登录。 | 否 | （无） |
| `list_trips` | 列出当前账户的所有行程（编号、标题、日期、天数、地点数）。 | 否 | （无） |
| `create_trip` | 新建行程：标题，加上起止日期或天数。 | 否 | `title`*、`description`、`start_date`、`end_date`、`days`、`currency`、`open` |
| `open_trip` | 在窗口里打开某个行程（等同于点它的卡片）。 | 否 | `tripId`* |
| `delete_trip` | 删除行程及其全部日程、地点、预订和预算，不可撤销。 | 是：删除整个行程及其日程、地点、预订和预算 | `tripId`* |
| `get_trip` | 行程全貌：每天安排的地点、预订清单和预算合计。 | 否 | `tripId`* |
| `add_place` | 给行程添加地点，可同时排到某一天（第几天，1 为第一天）。 | 否 | `tripId`*、`name`*、`lat`、`lng`、`address`、`notes`、`day` |
| `list_places` | 列出行程里的地点，以及每个地点排在第几天。 | 否 | `tripId`* |
| `add_booking` | 记录一条预订（酒店、航班、火车、餐厅、活动等）。 | 否 | `tripId`*、`title`*、`type`、`status`、`confirmation_number`、`time`、`end_time`、`location`、`notes`、`day` |
| `list_bookings` | 列出行程的预订。 | 否 | `tripId`* |
| `add_budget_item` | 记一笔预算条目（花费）。 | 否 | `tripId`*、`name`*、`amount`*、`category`、`note` |
| `list_budget` | 列出行程的预算条目，以及合计和各类别小计。 | 否 | `tripId`* |
| `open_trip_in_new_window` | 在应用的第二个窗口里打开这个行程；两个窗口编辑同一行程，改动实时互相可见。 | 否 | `tripId`* |
| `budget_guard` | 【新功能】预算红线：查看行程红线、已花费、剩余、各类别占比和预警，不改任何数据；设置红线用 set_budget_cap。 | 否 | `tripId`* |
| `set_budget_cap` | 【新功能】设置行程的预算红线（行程货币），0 取消红线；会覆盖行程现有的红线。返回和 budget_guard 一样的报告。 | 是：覆盖行程现有的预算红线（0 为取消红线） | `tripId`*、`cap`* |
| `import_places` | 【新功能】批量导入地点：每行“名称 \| 纬度, 经度 \| 第2天 \| 备注”，已存在的同名地点会跳过。 | 否 | `tripId`*、`text`* |
| `suggest_packing` | 【新功能】智能行李：按行程天数和出行类型生成行李清单；apply 为真时加入行程的行李清单（已有的不重复）。出行类型写错时返回 invalid_args，并列出可选的类型。 | 否 | `tripId`*、`scenarios`、`apply` |
| `check_day_pace` | 【新功能】日程节奏体检：每天的地点数、步行距离、总时长，标出空闲/过满/过长/过远的日子和预订时间冲突，并给出更短的游览顺序，不改任何数据；要改成更短顺序用 optimize_day。 | 否 | `tripId`* |
| `optimize_day` | 【新功能】把某一天的游览顺序改成 check_day_pace 给出的更短顺序；会替换这一天现有的顺序。返回改完后的节奏体检报告和实际改了什么。 | 是：替换这一天地点现有的游览顺序 | `tripId`*、`day`* |
<!-- /actions -->

参数不对（行程不存在、`day` 超出天数、金额是负数）时，回答是错误 `invalid_args`、`not_found` 或 `rejected`（登录被拒），错误里有原因。没登录时，要账户的动作回答 `not_signed_in`。

### 每个动作怎么测（总管评测用）

在刚装好的应用上按顺序调用。端到端测试 `the action table of the README holds, step by step` 就是按这张表一步步调用、核对结果的。

| 顺序 | action | 对应的功能 | 参数 | 预期结果 |
|---|---|---|---|---|
| 1 | `get_session` | 注册登录 | `{}` | `signedIn` 是 `false`，`hasAccounts` 是 `false` |
| 2 | `sign_up` | 注册登录 | `{"username":"ada","email":"ada@example.com","password":"Passw0rd-Trek1"}` | `user.role` 是 `admin`，窗口进入「我的旅行」 |
| 3 | `get_session` | 注册登录 | `{}` | `signedIn` 是 `true`，`user.username` 是 `ada` |
| 4 | `create_trip` | 新建行程 | `{"title":"Kyoto Autumn","days":4,"currency":"CNY"}` | 返回 `trip.id`，`trip.days` 是 `4` |
| 5 | `list_trips` | 新建行程 | `{}` | 一个行程 `Kyoto Autumn` |
| 6 | `add_place` | 添加地点 | `{"tripId":<4 的 id>,"name":"Fushimi Inari","lat":34.9671,"lng":135.7727,"day":1}` | `day` 是 `1` |
| 7 | `add_place` | 添加地点 | `{"tripId":<id>,"name":"Kinkaku-ji","lat":35.0394,"lng":135.7292,"day":2}` | `day` 是 `2` |
| 8 | `list_places` | 添加地点 | `{"tripId":<id>}` | 两个地点，排在第 1、2 天 |
| 9 | `open_trip` | 新建行程 | `{"tripId":<id>}` | 窗口显示这个行程的规划页，地点列表里有两个地点 |
| 10 | `add_booking` | 预订 | `{"tripId":<id>,"title":"Cross Hotel","type":"hotel","confirmation_number":"CH-77","time":"2027-03-01T15:00","day":1}` | `booking.status` 是 `confirmed` |
| 11 | `list_bookings` | 预订 | `{"tripId":<id>}` | 一条预订 |
| 12 | `add_budget_item` | 预算 | `{"tripId":<id>,"name":"Okonomiyaki","amount":120,"category":"food"}` | 返回条目 |
| 13 | `add_budget_item` | 预算 | `{"tripId":<id>,"name":"Subway pass","amount":60.5,"category":"transport"}` | 返回条目 |
| 14 | `list_budget` | 预算 | `{"tripId":<id>}` | `total` 是 `180.5`，`byCategory` 是 `{food:120, transport:60.5}` |
| 15 | `get_trip` | 全貌 | `{"tripId":<id>}` | `days` 有 4 天，`bookings` 一条，`budget.total` 是 `180.5` |
| 16 | `set_budget_cap` 再 `budget_guard` | 新功能：预算红线 | `{"tripId":<id>,"cap":200}`；再 `{"tripId":<id>}` | 两次的 `spent` 都是 `180.5`，`percent` 是 `90`，`status` 是 `warning` |
| 17 | `import_places` | 新功能：批量导入 | `{"tripId":<id>,"text":"Nishiki Market | 35.005, 135.765 | 第3天\nGion | 35.0037, 135.7788"}` | `added` 有 2 个，Nishiki Market 排在第 3 天 |
| 18 | `suggest_packing` | 新功能：智能行李 | `{"tripId":<id>,"scenarios":["abroad","family"],"apply":true}` | `added` 里是新加的物品（20 项以上），行程的行李清单里有了；`scenarios` 里写 `["moon"]` 时错误 `invalid_args`，说明里写 `must be one of abroad, beach, hiking, winter, family, business` |
| 19 | `check_day_pace` 再 `optimize_day` | 新功能：节奏体检 | `{"tripId":<id>}`；再 `{"tripId":<id>,"day":1}` | `days` 有 4 项，每项有 `stops`、`km`、`totalHours`、`flags`；`optimize_day` 返回 `applied.day` 是 `1`，`days` 还是 4 项 |
| 20 | `open_trip_in_new_window` | 两个窗口 | `{"tripId":<id>}` | 在 Dopame 里打开第二个窗口并显示这个行程；`acdev test` 的单应用会话开不了第二个窗口，回答是带原因的错误 |
| 21 | `sign_out` | 注册登录 | `{}` | 窗口回到登录页 |
| 22 | `sign_in` | 注册登录 | `{"email":"ada@example.com","password":"Passw0rd-Trek1"}` | 窗口回到「我的旅行」 |
| 23 | `delete_trip` | 清理 | `{"tripId":<id>}` | `list_trips` 是 `[]` |

### 总管能操作

总管按页面语义树里的角色和名字操作界面（界面语言跟随系统，括号里是英文界面的名字）：

- 启动：后端起来前，页面上的「TREK 正在启动…」是 `status`。
- 创建账户 / 登录页：用户名、邮箱、密码三个文本框有名字（输入框的占位文字：`admin`、`your@email.com`、`••••••••`）；**创建账户**（Create Account）、**登录**（Sign In）是按钮；密码的显示/隐藏图标按钮有名字（补丁 0006）。
- 「我的旅行」是标题（`heading`）；**新建旅行**（New Trip）是按钮；新建对话框（`dialog`）里标题是文本框，**创建新旅行**（Create New Trip）是按钮。
- 行程页：**计划 / 预订 / 费用**（Plan / Bookings / Budget）是按钮；**添加地点/活动**（Add Place/Activity）是按钮，对话框里 **名称 / 纬度 / 经度**（Name / Latitude / Longitude）是文本框，**添加**（Add）是按钮；地点列表里每个地点是一个 `option`，名字就是地点名；**手动添加**（Add manually）、**添加支出**（Add Expense）是按钮，支出对话框里「这笔花在哪了」（What was it for）和金额是文本框。
- 旅行工具箱：标签栏里的 **旅行工具箱**（Trip tools）是按钮；打开后是名字相同的 `dialog`，里面是一个 `tablist`，四个功能是 `tab`，每页是有名字的 `tabpanel`；预算红线是数字框（`spinbutton`）加 **保存红线**（Save red line）按钮，已花费占红线的比例是 `progressbar`（有 `aria-valuenow`）；批量导入的文本框名字是「每行一个地点」（One place per line），**导入地点**（Import places）是按钮；智能行李的出行类型是复选框（出境游、户外徒步等），**加入行李清单**（Add to packing list）是按钮；每天的体检卡片里有 **按最短路线排序**（Sort by shortest route）按钮。标题栏里的「在新窗口打开」和「关闭」是带名字的图标按钮。
- 应用内的确认框（替代 `confirm()`）是 `alertdialog`，名字是「请确认」（Please confirm），里面有确认和取消按钮。
- 行程聊天的表情按钮和发送按钮有名字（补丁 0006）。

这些名字也是端到端测试用的（`e2e/` 按角色和名字找控件，不用像素坐标）。地图是图块，地图上的点没有名字；总管要读或改地点，用 `list_places`、`add_place` 这些 action。

## 端到端测试

`e2e/` 里的测试在真实运行时里跑，每个测试都从空的数据目录开始（所以每个测试也覆盖了第一次启动：迁移、建管理员账户）：

| 文件 | 测试 | 查什么 |
|---|---|---|
| `core.e2e.ts` | 1. 注册、退出、登录 | 界面注册第一个账户（管理员）；退出后用邮箱密码登录 |
| | 2. 新建行程并添加地点 | 界面新建行程、进入、添加带坐标的地点；接口里有这个地点 |
| | 3. 记录预订和预算 | 界面添加一条预订（带预订码）和一笔支出；接口里都有 |
| | 4. 两个窗口同时编辑实时可见 | 第二个客户端（自己的 WebSocket 加页面自己的请求）加地点和支出，这个窗口不刷新就显示；这个窗口的界面加地点，第二个客户端的 WebSocket 收到 `place:created` |
| `actions.e2e.ts` | 账户 | `get_session`、`sign_up`、`sign_out`、`sign_in`，错误的密码被拒 |
| | 行程和地点 | `create_trip`、`add_place`（含第 9 天报错）、`list_places`、`get_trip`、`open_trip`、`delete_trip` |
| | 预订和预算 | `add_booking`、`list_bookings`、`add_budget_item`（负数报错）、`list_budget`，窗口里能看到 |
| | 动作表 | 按「每个动作怎么测」一步步调用，23 步 |
| `features.e2e.ts` | 预算红线 | 设红线、80% 提醒、另一个窗口加支出后超红线告警，`set_budget_cap`、`budget_guard` |
| | 批量导入地点 | 粘贴 5 行（含重复和坐标超范围），导入 3 个，跳过 2 个，第 1、2 天各有一个地点，规划页马上显示；`import_places` |
| | 智能行李 | 勾选两种类型、预览、加入，再预览是 0 项；`suggest_packing` |
| | 日程节奏体检 | 空闲、过满、预订冲突三种标记，「按最短路线排序」改变顺序、里程变短；`check_day_pace`、`optimize_day` |
| `look.e2e.ts` | 地图和工具箱的样子（1280x800 和 800x600 各一个测试） | 至少一张地图图块加载成功（`naturalWidth > 0`）；工具箱按钮不盖住地图的版权说明，也不盖住标签；打开面板和四个标签页，面板在窗口里，没有横向溢出，没有内容比面板宽，不盖住版权说明；截图默认存到系统临时目录，设了 `LOOK_SHOTS` 就存到那里（见下） |
| `persist.e2e.ts` | 数据重启后还在 | 启动应用、注册、加行程、地点、预订、预算和红线，退出；用同一个数据目录再启动，全部还在，账户还是管理员 |

```sh
acdev test
```

不用加参数：默认的并行（几个文件同时跑）下，15 个测试连续跑了两遍，都全部通过。内存少的电脑（空闲内存不到 4 GB）上同时跑几个文件时，运行时可能启动超时或断开连接，这时用 `acdev test --workers 1` 一次跑一个文件。

测试运行时不要往项目目录里写文件：`acdev test` 在测试期间发现项目里有文件变化，会重新构建应用并重新加载所有测试的页面，别的测试就会在中途失败（页面重载后登录状态没了）。所以 `look.e2e.ts` 默认把截图写到系统临时目录。要更新 `docs/screenshots/` 里的截图，单独跑这一个文件：

```sh
$env:LOOK_SHOTS = "docs/screenshots"   # PowerShell；bash 里写 LOOK_SHOTS=docs/screenshots acdev test e2e/look.e2e.ts
acdev test e2e/look.e2e.ts
```

**两个窗口**：`acdev test` 的单应用会话只有一个应用窗口，开不了第二个窗口。所以核心功能 4 里「另一个窗口」是第二个客户端：它用页面自己的 `fetch` 和 `WebSocket` 连同一个后端，和第二个 TREK 窗口发的请求、收的实时消息一样。真实的第二个窗口用 `open_trip_in_new_window`（旅行工具箱标题栏的「在新窗口打开」图标按钮）在 Dopame 里打开。

## 截图

`e2e/look.e2e.ts` 在 1280x800 和 800x600 两个尺寸下拍的图，在 `docs/screenshots/`（用上面的 `LOOK_SHOTS` 命令生成，测试窗口按测试的 `size` 选项打开）：

| 内容 | 1280x800 | 800x600 |
|---|---|---|
| 行程页（地图有图块，工具箱按钮在标签栏里） | `trip-1280x800.png` | `trip-800x600.png` |
| 工具箱：预算红线 | `tools-budget-guard-1280x800.png` | `tools-budget-guard-800x600.png` |
| 工具箱：批量导入地点 | `tools-import-places-1280x800.png` | `tools-import-places-800x600.png` |
| 工具箱：智能行李 | `tools-smart-packing-1280x800.png` | `tools-smart-packing-800x600.png` |
| 工具箱：日程节奏体检 | `tools-day-pace-1280x800.png` | `tools-day-pace-800x600.png` |

## 和原项目的不同

- 数据都在应用数据目录里，没有 Docker、环境变量和日志里的随机密码；第一个注册的账户是管理员。
- 没有 PWA、service worker 和新版本说明卡片；界面语言是 7 种；没有帮助页的视频、区域边界和 PDF 订单解析（见「去掉了什么」）。
- 运行 TREK 的数据库用 `bun:sqlite`，不是原生的 `better-sqlite3`；两者的接口由 `src/shims/better-sqlite3.js` 对上，TREK 的数据库代码没有改。
- 窗口里的外部链接（地点网站、地图）交给系统浏览器打开。
- 新加了「旅行工具箱」里的四个功能和 22 个总管 action。

## 已知问题

- 地图底图通过应用自己的服务器取图块，第一次看一个地方要联网，之后从应用数据目录的 `tile-cache/` 读缓存；地点搜索（Nominatim）和汇率也要联网。没网又没有缓存时地图是空白，行程、地点、预订、预算照常用，手动填坐标也能加地点。
- 「旅行工具箱」的四个功能用的是行程里的数据：红线按账户记，换一个账户看不到别人的红线。
- 总管的 `open_trip_in_new_window` 在 `acdev test` 的单窗口会话里开不了第二个窗口；在 `dopameos-20261205` 镜像的虚拟机里也开不出：连已声明 `open` 能力的应用（本应用、agar-io-clone）调用 `open` 时，平台的做法是把唯一的窗口关掉再重开（平台问题，不是应用的问题）。所以核心功能 4 没能用两个真实窗口验证；两个窗口之间的实时同步，是用同一个后端的第二个客户端验证的（见「端到端测试」）。
- 安装要在开发机上执行 4 条命令（克隆、`bun install --frozen-lockfile`、`acdev build`、`acdev install`）；装好后应用本身没有要手动做的设置，只有第一次打开时在页面里创建管理员账户（没有预置密码）。
- 数据：关掉应用再打开，数据还在（应用数据目录里的数据库、上传的文件和地图缓存）。已在 Dopame 虚拟机里验证（镜像 dopameos-20261205：退出应用后、重启会话后数据都在）。内存：不设 heapMb 时上限是 1 GiB，设 heapMb: 1024 是 4 GiB（FAQ Q19）；本应用设了 `heapMb: 1024`，内存上限是 4 GiB。

## AI 工具

- Kiro（Claude）：读 TREK 源码、写补丁、构建脚本、总管动作、新功能、端到端测试和这份说明；人工检查界面和测试结果。

## 许可证

AGPL-3.0，见 `LICENSE`。
