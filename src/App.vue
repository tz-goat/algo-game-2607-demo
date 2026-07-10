<script setup lang="ts">
// import { NButton } from 'naive-ui'
import ControlPanel from './components/ControlPanel.vue'
import { useMessage } from 'naive-ui'

const message = useMessage()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasPanelRef = ref<HTMLDivElement | null>(null)

const playerPos = ref<CellPos>({ r: 0, c: 0 })
const goalPos = ref<CellPos>({ r: 0, c: 0 })

const hasWon = ref(false)

const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

type CellPos = { r: number; c: number }
type CellWalls = { t: boolean; r: boolean; b: boolean; l: boolean }
type MazeCell = { walls: CellWalls; visited: boolean }
type Maze = { rows: number; cols: number; grid: MazeCell[][] }
type MazeLayout = { cellSize: number; offsetX: number; offsetY: number }

const maze = ref<Maze | null>(null)
const mazeLayout = ref<MazeLayout | null>(null)

function createMaze(rows: number, cols: number): Maze {
  // 迷宫生成算法：Recursive Backtracker（深度优先回溯 / DFS）
  //
  // 思想：
  // - 每个格子一开始四面都是墙
  // - 从起点出发，随机走向“未访问过”的邻居格子
  // - 每走一步就“打通当前格与邻居格之间的墙”
  // - 如果当前格没有未访问邻居，就回溯（退回上一个分叉点）
  //
  // 性质：
  // - 最终所有格子连通（从起点可到任意格子）
  // - 不会产生环（任意两格之间路径唯一）=> 这种叫 perfect maze
  const grid: MazeCell[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      walls: { t: true, r: true, b: true, l: true },
      visited: false
    }))
  )
  goalPos.value = { r: rows - 1, c: cols - 1 }

  function inBounds(pos: CellPos) {
    return pos.r >= 0 && pos.r < rows && pos.c >= 0 && pos.c < cols
  }

  function getUnvisitedNeighbors(pos: CellPos): CellPos[] {
    // 按“上右下左”的顺序列出候选邻居，然后过滤掉越界或已访问的
    const candidates: CellPos[] = [
      { r: pos.r - 1, c: pos.c },
      { r: pos.r, c: pos.c + 1 },
      { r: pos.r + 1, c: pos.c },
      { r: pos.r, c: pos.c - 1 }
    ]
    return candidates.filter((p) => inBounds(p) && !grid[p.r]![p.c]!.visited)
  }

  function removeWallBetween(a: CellPos, b: CellPos) {
    // 打通 a 与 b 之间的墙（必须是相邻格子）
    // 例如 b 在 a 的上方：
    // - a 的 top 墙移除
    // - b 的 bottom 墙移除
    const cellA = grid[a.r]![a.c]!
    const cellB = grid[b.r]![b.c]!
    const dr = b.r - a.r
    const dc = b.c - a.c

    if (dr === -1 && dc === 0) {
      cellA.walls.t = false
      cellB.walls.b = false
      return
    }
    if (dr === 1 && dc === 0) {
      cellA.walls.b = false
      cellB.walls.t = false
      return
    }
    if (dr === 0 && dc === 1) {
      cellA.walls.r = false
      cellB.walls.l = false
      return
    }
    if (dr === 0 && dc === -1) {
      cellA.walls.l = false
      cellB.walls.r = false
    }
  }

  const stack: CellPos[] = []
  const start: CellPos = { r: 0, c: 0 }
  grid[start.r]![start.c]!.visited = true
  stack.push(start)

  while (stack.length > 0) {
    // 栈顶就是当前所在格子（DFS 的“当前节点”）
    const current = stack[stack.length - 1]!
    const neighbors = getUnvisitedNeighbors(current)
    if (neighbors.length === 0) {
      // 走到死胡同：回溯到上一个分叉点
      stack.pop()
      continue
    }
    // 在可走的未访问邻居里随机选一个，保证迷宫形态多样
    const next = neighbors[Math.floor(Math.random() * neighbors.length)]!
    removeWallBetween(current, next)
    grid[next.r]![next.c]!.visited = true
    stack.push(next)
  }

  // visited 只用于“生成阶段”的算法过程；生成完后清理，避免影响后续玩法
  for (const row of grid) {
    for (const cell of row) cell.visited = false
  }

  return { rows, cols, grid }
}

function fillCell(
  pos: CellPos,
  color: string,
  layout: MazeLayout
) {
  const canvas = canvasRef.value
  if(!canvas) return
  const ctx = canvas.getContext('2d')!
  if(!ctx) return

  const x = layout.offsetX + pos.c * layout.cellSize
  const y = layout.offsetY + pos.r * layout.cellSize
  const inset = Math.max(2, Math.floor(layout.cellSize * 0.2))
  ctx.fillStyle = color
  ctx.fillRect(
    x + inset,
    y + inset,
    layout.cellSize - inset * 2,
    layout.cellSize - inset * 2
  )
}

function drawMaze(ctx: CanvasRenderingContext2D, cssW: number, cssH: number, mazeData: Maze) {
  ctx.clearRect(0, 0, cssW, cssH)

  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, cssW, cssH)

  // 用画布尺寸推导“每格像素尺寸”，并让迷宫在画布中居中
  const margin = 5
  const usableW = Math.max(1, cssW - margin * 2)
  const usableH = Math.max(1, cssH - margin * 2)
  const size = Math.max(1, Math.floor(Math.min(usableW / mazeData.cols, usableH / mazeData.rows)))

  const gridW = mazeData.cols * size
  const gridH = mazeData.rows * size
  const offsetX = Math.floor((cssW - gridW) / 2)
  const offsetY = Math.floor((cssH - gridH) / 2)
  mazeLayout.value = { cellSize: size, offsetX, offsetY }

  ctx.strokeStyle = '#0f172a'
  ctx.lineWidth = 1
  ctx.lineCap = 'square'

  // 逐格绘制“墙线段”
  ctx.beginPath()
  for (let r = 0; r < mazeData.rows; r++) {
    for (let c = 0; c < mazeData.cols; c++) {
      const cell = mazeData.grid[r]![c]!
      const x = offsetX + c * size
      const y = offsetY + r * size

      if (cell.walls.t) {
        ctx.moveTo(x, y)
        ctx.lineTo(x + size, y)
      }
      if (cell.walls.r) {
        ctx.moveTo(x + size, y)
        ctx.lineTo(x + size, y + size)
      }
      if (cell.walls.b) {
        ctx.moveTo(x + size, y + size)
        ctx.lineTo(x, y + size)
      }
      if (cell.walls.l) {
        ctx.moveTo(x, y + size)
        ctx.lineTo(x, y)
      }
    }
  }
  ctx.stroke()

  // 起点 / 终点（先用色块标记，后续你会在这里画玩家）
  fillCell(playerPos.value, '#22c55e', mazeLayout.value!)
  fillCell(goalPos.value, '#ef4444', mazeLayout.value!)
}

function drawCanvas(cssWidth?: number, cssHeight?: number) {
  const container = canvasPanelRef.value
  const canvas = canvasRef.value
  const mazeData = maze.value
  if (!container || !canvas || !mazeData) return

  const cssW = Math.max(1, Math.floor(cssWidth ?? container.clientWidth))
  const cssH = Math.max(1, Math.floor(cssHeight ?? container.clientHeight))

  const dpr = window.devicePixelRatio || 1
  const backingW = Math.max(1, Math.floor(cssW * dpr))
  const backingH = Math.max(1, Math.floor(cssH * dpr))

  if (canvas.width !== backingW) canvas.width = backingW
  if (canvas.height !== backingH) canvas.height = backingH

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  drawMaze(ctx, cssW, cssH, mazeData)
}

function checkArrival(){
  // 到达终点后，显示成功提示
  const { r: pr, c: pc } = playerPos.value
  const { r: gr, c: gc } = goalPos.value
  return pr === gr && pc === gc
}

function movePlayer(direction: string){
  if(!maze.value) return
  if(checkArrival()) return

  const {r, c} = playerPos.value
  const currentGrid = maze.value.grid[r]![c]!
  switch(direction){
    case 'ArrowUp':
      if(currentGrid.walls.t){ 
        break
      }
      playerPos.value.r--
      break
    case 'ArrowDown':
      if(currentGrid.walls.b){ 
        break
      }
      playerPos.value.r++
      break
    case 'ArrowLeft':
      if(currentGrid.walls.l){ 
        break
      }
      playerPos.value.c--
      break
    case 'ArrowRight':
      if(currentGrid.walls.r){ 
        break
      }
      playerPos.value.c++
      break
  }
  drawCanvas()
  if(checkArrival()){
    hasWon.value = true
    fillCell(goalPos.value, '#FFFF00', mazeLayout.value!)
    message.success('恭喜你，你到达了终点！')
  }
}


let ro: ResizeObserver | null = null

onMounted(() => {
  // 1. 初始化迷宫
  maze.value = createMaze(5, 5)
  drawCanvas()

  // 2. 监听画布尺寸变化，方便迷宫响应窗口大小变化
  ro = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (!entry) return
    const { width, height } = entry.contentRect
    drawCanvas(width, height)
  })

  if (canvasPanelRef.value){ 
    ro.observe(canvasPanelRef.value)
  }

    // 3. 监听键盘事件
  document.addEventListener('keydown', (e) => {
    if(ARROW_KEYS.includes(e.key)){
      movePlayer(e.key)
    }
  })
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
})

function restart(){
  hasWon.value = false
  playerPos.value = { r: 0, c: 0 }
  drawCanvas()
}
</script>

<template>
    <div class="flex min-h-screen flex-col">
    <div  class="w-full bg-red-100 h-[50px] px-[20px] flex items-center">
      This is the header
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 p-[20px] flex-1">
      <div ref="canvasPanelRef"  class="border-4 border-double h-full"> 
        <canvas ref="canvasRef" id="canvas" class="block w-full h-full"></canvas>
      </div>
      <ControlPanel @restart="restart" />
    </div>
  </div>
</template>
