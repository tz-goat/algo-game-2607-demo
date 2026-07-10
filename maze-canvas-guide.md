# 用 Canvas 从零实现一个迷宫游戏（分步骤教学文档）

面向从未用过 Canvas 的情况：每一步都有“你需要学的点 + 产出 + 验收标准”。目标是做出一个可玩 MVP：随机生成迷宫、用键盘控制小人移动、碰撞检测、到达终点判定胜利，并且在不同屏幕上清晰渲染。

---

## 0) 你要做的迷宫游戏 MVP 是什么

### MVP 功能清单
- 迷宫是一个网格（例如 21×21 或 31×31），每次刷新可随机生成。
- 画面使用 Canvas 渲染：墙、道路、玩家、终点。
- 玩家用键盘方向键或 WASD 移动（按格移动）。
- 玩家不能穿墙（碰撞检测）。
- 到达终点显示胜利状态，并支持重开/再生成。

### 为什么用“格子迷宫”
格子迷宫有两个优势：
- 逻辑简单：地图、碰撞、寻路都能统一在 row/col 上做。
- 渲染简单：每个格子画一个矩形或画墙线段即可。

---

## 1) Canvas 最小知识：先让它“能画”

### 你需要学的点
- Canvas 是一块“画布”，用 `getContext('2d')` 拿到 2D 绘图上下文。
- 坐标系：左上角是 (0,0)，x 向右、y 向下。
- 常用 API：`clearRect`、`fillRect`、`strokeRect`、`beginPath/moveTo/lineTo/stroke`、`fillText`。

### 产出
你能在画布上画背景、画一个方块、画文字。

### 验收标准
- 看到纯色背景
- 看到一个方块
- 看到标题文字

---

## 2) 关键基础：高分屏清晰渲染（devicePixelRatio）

### 你需要学的点
Canvas 有两个尺寸：
- CSS 尺寸：`style.width/height` 或在布局中由容器撑开
- 像素缓冲区尺寸：`canvas.width/height`（真正绘制的像素）

在 Retina 屏上如果只设置 CSS 尺寸会糊，需要用 `devicePixelRatio` 放大缓冲区，再缩放绘制坐标。

### 推荐做法（核心步骤）
- 读取容器实际像素：`getBoundingClientRect()`
- 设置：
  - `canvas.style.width = cssW + 'px'`
  - `canvas.style.height = cssH + 'px'`
  - `canvas.width = Math.floor(cssW * dpr)`
  - `canvas.height = Math.floor(cssH * dpr)`
- 然后：`ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`，让你后续仍然用 CSS 像素坐标绘制。

### 验收标准
- 线条和文字清晰，不发虚。

---

## 3) 数据结构：用“格子 + 墙”表示迷宫

迷宫生成和碰撞都依赖数据结构，先把表示方式选好。

### 方案 A（推荐新手）：每个格子记录四面墙
对每个 cell 保存：
- `top/right/bottom/left` 是否是墙
- `visited` 用于生成算法

示例类型（伪结构，用于理解，不要求完全照抄）：
- `grid[r][c] = { walls: { t: true, r: true, b: true, l: true }, visited: false }`

优点：
- 生成算法（深度优先回溯）实现直观
- 渲染墙只要按 walls 画线

### 方案 B：用“墙格/路格”二维数组
例如用 odd/even 坐标：墙占一格、路占一格（典型 2n+1 迷宫）。
优点是渲染简单（每格一个色块），缺点是生成逻辑对新手更绕。

本教程后续以 **方案 A** 为主。

### 验收标准
- 你能在代码里构建一个 `rows×cols` 的 grid，并默认每格四面墙都为 true。

---

## 4) 迷宫生成：深度优先回溯（Recursive Backtracker）

这是最适合做“可玩迷宫”的生成算法之一：
- 从起点开始随机走到没访问过的邻居
- 每走一步，打通当前格和邻居格之间的墙
- 如果走不动就回溯（用栈）

### 你需要学的点
- 栈（stack）/回溯
- 随机打乱方向（保证迷宫多样性）
- “打通墙”的规则：当前格和邻居格的相对方向决定要移除哪两面墙

### 生成步骤（可直接按这个顺序写）
1. 创建 grid（全墙，visited=false）
2. 选一个起点 cell，标记 visited
3. 准备栈 `stack=[start]`
4. while stack 非空：
   - 取栈顶 current
   - 找出 current 周围未访问的邻居（上/右/下/左且在边界内）
   - 如果有邻居：
     - 随机选一个 neighbor
     - 移除 current 与 neighbor 之间对应的两面墙
     - 标记 neighbor visited
     - push neighbor
   - 如果没有邻居：
     - pop（回溯）

### 验收标准
- 每次生成都能得到一张“连通”的迷宫（不会把区域隔离成不可达）。

---

## 5) 渲染迷宫：把“墙”画到 Canvas

### 你需要学的点
- 把 row/col 映射到像素：`x = offsetX + c * cellSize`，`y = offsetY + r * cellSize`
- 画线段：`beginPath -> moveTo -> lineTo -> stroke`

### 渲染策略（推荐）
- 背景先填充（道路）
- 迷宫墙用较深色线条绘制
- 玩家和终点用填充色块绘制

### 渲染步骤
1. 清屏（clearRect）
2. 画背景（fillRect）
3. 计算 cellSize、gridWidth/Height、offsetX/offsetY（居中）
4. 遍历每个 cell，按 walls 画四条边（或只画需要的边）
5. 画玩家（一个小方块或圆）
6. 画终点（一个明显颜色）

### 验收标准
- 迷宫墙清晰
- 每个格子的墙连接正确（没有明显断裂或错位）

---

## 6) 玩家与碰撞：按格移动，不穿墙

### 你需要学的点
- 玩家状态：`player = { r, c }`
- 按键事件：`keydown`
- 碰撞检测不需要复杂几何：只要看“想走的方向是否有墙”

### 规则
当玩家在 (r,c)，想向上走：
- 如果 `grid[r][c].walls.t` 为 true，则不能移动
- 否则 `player.r -= 1`

其它方向同理：
- 右：检查 `walls.r`
- 下：检查 `walls.b`
- 左：检查 `walls.l`

### 验收标准
- 玩家只能沿着迷宫通道移动
- 不会走出边界

---

## 7) 终点判定与 UI 状态

### 你需要学的点
- 简单的游戏状态机：`status = 'playing' | 'win'`
- 事件触发重绘

### 规则
- 当 `player.r === goal.r && player.c === goal.c`：
  - status=win
  - 在画布上显示胜利文字（或弹窗/提示）

### 验收标准
- 到达终点能稳定触发“胜利”

---

## 8) 输入与体验升级（可选但推荐）

### 8.1 连续移动（按住键）
两种方式：
- 简单版：每次 keydown 移动一格
- 升级版：按住键用定时器每 80–120ms 移动一次（要避免重复触发过快）

### 8.2 重新生成 / 重置
- 重新生成：重新跑生成算法，重置 player 和 goal
- 重置：保留迷宫，只把 player 回到起点

### 8.3 可视化增强
- 起点/终点标记（颜色或图标）
- 玩家用圆形更醒目
- 胜利时画半透明遮罩

---

## 9) 让它适配你的 Vue 项目（推荐落地方式）

你现在用 Vue 做页面，这里给出最稳的组织方式（不要求你立刻拆组件，先能跑起来就行）。

### 推荐结构（从简到繁）
1. 先在一个组件里完成（方便学习）
   - 一个 `<canvas ref="...">`
   - `onMounted` 初始化 canvas 尺寸与事件监听
   - 用 `ref` 保存 grid/player/goal/status
   - 状态变化调用 `draw()`
2. 稳定后再拆：
   - `MazeCanvas.vue` 专管渲染 + 输入
   - `ControlPanel.vue` 专管按钮/难度/重开

### 在 Vue 里要注意的点
- `ResizeObserver` 监听容器变化，重设 canvas backing size，然后重绘
- `onBeforeUnmount` 解绑事件监听（keydown、resizeObserver）

---

## 10) 你做完后应该具备的 Canvas 能力清单（自测）
- 你能解释：为什么要用 `devicePixelRatio`，以及怎么让 Canvas 不糊。
- 你能把任意“网格数据结构”画到画布上，并让它随容器 resize 正确缩放。
- 你能处理输入（键盘/鼠标）并把输入转换成“游戏状态变更”。
- 你能用一个 `draw()` 函数让画面始终与状态一致（状态驱动渲染）。

---

## 11) 下一阶段（迷宫 + 算法游戏融合）
当迷宫能玩之后，你可以自然过渡到“算法游戏网站”的主线：
- 增加“显示迷宫最短路”的模式（BFS/A\*）
- 把探索过程动画化（stepper：每一步扩展一个节点）
- Naive UI 面板提供：算法选择、速度滑块、Run/Pause/Step、统计信息

