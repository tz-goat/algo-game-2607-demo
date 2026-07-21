import { describe, it, expect } from 'vitest'
import { createMaze } from '@/maze/create-maze'
import type { CellPos, Maze } from '@/maze/types'

function keyOf(pos: CellPos): string {
  return `${pos.r},${pos.c}`
}

describe('createMaze', () => {
  it('生成的迷宫尺寸正确', () => {
    const maze = createMaze(10, 10)
    expect(maze.rows).toBe(10)
    expect(maze.cols).toBe(10)
    expect(maze.grid).toHaveLength(10)
    expect(maze.grid[0]).toHaveLength(10)
  })

  it('相邻格子的墙是对称一致的', () => {
    const maze = createMaze(10, 10)
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const cell = maze.grid[r]![c]!
        if (r + 1 < maze.rows) {
          expect(cell.walls.b).toBe(maze.grid[r + 1]![c]!.walls.t)
        }
        if (c + 1 < maze.cols) {
          expect(cell.walls.r).toBe(maze.grid[r]![c + 1]!.walls.l)
        }
      }
    }
  })

  it('从起点出发能到达终点', () => {
    const maze = createMaze(10, 10)
    const start: CellPos = { r: 0, c: 0 }
    const goal: CellPos = { r: maze.rows - 1, c: maze.cols - 1 }
    expect(isReachable(maze, start, goal)).toBe(true)
  })

  it('从起点出发能到达所有格子（全连通）', () => {
    const maze = createMaze(10, 10)
    const start: CellPos = { r: 0, c: 0 }
    const reachable = getReachableSet(maze, start)
    expect(reachable.size).toBe(maze.rows * maze.cols)
  })
})

// 通过下方方法获取所有可访问节点
function isReachable(maze: Maze, start: CellPos, goal: CellPos): boolean {
  const visited = getReachableSet(maze, start)
  return visited.has(keyOf(goal))
}

// 核心-BFS 算法，这里不用 DFS 避免栈太深造成栈溢出，
// labuladong-BFS:https://labuladong.online/zh/algo/essential-technique/bfs-framework/
function getReachableSet(maze: Maze, start: CellPos): Set<string> {
  const visited = new Set<string>()

  const queue: CellPos[] = [start]
  visited.add(keyOf(start))

  let head = 0
  while (head < queue.length) {
    // shift() 每次都会移动数组元素，遍历多了会变慢。
    // 更常见写法是用 head 指针： curr = queue[head++] ，整体变成 O(n)
    const curr = queue[head]!
    head++

    const neighbors = getNeighbors(maze, curr)
    for (const n of neighbors) {
      const k = keyOf(n)
      if (visited.has(k)) continue
      visited.add(k)
      queue.push(n)
    }
  }

  return visited
}

function getNeighbors(maze: Maze, pos: CellPos): CellPos[] {
  const cell = maze.grid[pos.r]![pos.c]!
  const neighbors: CellPos[] = []

  if (!cell.walls.t && pos.r - 1 >= 0) neighbors.push({ r: pos.r - 1, c: pos.c })
  if (!cell.walls.r && pos.c + 1 < maze.cols) neighbors.push({ r: pos.r, c: pos.c + 1 })
  if (!cell.walls.b && pos.r + 1 < maze.rows) neighbors.push({ r: pos.r + 1, c: pos.c })
  if (!cell.walls.l && pos.c - 1 >= 0) neighbors.push({ r: pos.r, c: pos.c - 1 })

  return neighbors
}
