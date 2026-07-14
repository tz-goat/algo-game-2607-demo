<script setup lang="ts">
import ControlPanel from './components/ControlPanel.vue'
import { useMessage } from 'naive-ui'
import type { CellPos, Maze, MazeLayout } from '@/maze/types'
import { createMaze } from '@/maze/create-maze'
import { findPath } from '@/maze/find-path'

const message = useMessage()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const canvasPanelRef = ref<HTMLDivElement | null>(null)

const MAZE_ROW = 6
const MAZE_COL = 6

const INITIAL_POS = { r: 0, c: 0 } as CellPos
const GOAL_POS = { r: MAZE_ROW - 1, c: MAZE_COL - 1 } as CellPos
const playerPos = ref({r: INITIAL_POS.r, c: INITIAL_POS.c})
// const goalPos = ref(GOAL_POS)

const hasWon = ref(false)

const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']


const maze = ref<Maze | null>(null)
const mazeLayout = ref<MazeLayout | null>(null)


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



function drawPath(maze: Maze, layout: MazeLayout){
    // 绘制最短路径
  const path = findPath(maze, INITIAL_POS, GOAL_POS)  
  const canvas = canvasRef.value
  if(!canvas) return

  const ctx = canvas.getContext('2d')!
  if(!ctx) return

  ctx.globalAlpha = 0.25
  for(const pos of path){
    ctx.fillStyle = '#FFBF00'
    const x = layout.offsetX + pos.c * layout.cellSize
    const y = layout.offsetY + pos.r * layout.cellSize

    ctx.fillRect(x, y, layout.cellSize, layout.cellSize)
  }
  ctx.globalAlpha = 1
  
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
  fillCell(GOAL_POS, '#ef4444', mazeLayout.value!)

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
    // 绘制最短路径
  drawPath(mazeData, mazeLayout.value!)
}

function checkArrival(){
  // 到达终点后，显示成功提示
  const { r: pr, c: pc } = playerPos.value
  const { r: gr, c: gc } = GOAL_POS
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
    fillCell(GOAL_POS, '#FFFF00', mazeLayout.value!)
    message.success('恭喜你，你到达了终点！')
  }
}


let ro: ResizeObserver | null = null

onMounted(() => {
  // 1. 初始化迷宫
  maze.value = createMaze(MAZE_ROW, MAZE_COL)
  drawCanvas()


  // 3. 监听画布尺寸变化，方便迷宫响应窗口大小变化
  ro = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (!entry) return
    const { width, height } = entry.contentRect
    drawCanvas(width, height)
  })

  if (canvasPanelRef.value){ 
    ro.observe(canvasPanelRef.value)
  }

    // 4. 监听键盘事件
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
      <ControlPanel @restart="restart" @move-player="movePlayer" />
    </div>
  </div>
</template>
