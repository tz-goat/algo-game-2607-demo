import type { CellPos, MazeCell, Maze } from './types'

export function createMaze(rows: number, cols: number): Maze {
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
    for (const cell of row){ 
        cell.visited = false
    }
  }

  return { rows, cols, grid }
}