import type { CellPos, Maze } from './types'

type RenderMazeOptions = {
  start?: CellPos
  end?: CellPos
  player?: CellPos
  path?: CellPos[]
}

function keyOf(pos: CellPos) {
  return `${pos.r}_${pos.c}`
}

export function renderMaze(maze: Maze, options: RenderMazeOptions = {}) {
  // 将 Maze(grid[r][c].walls.{t,r,b,l}) 渲染成可 console.log 的 ASCII 字符串，
  // 用于在调试时“肉眼看懂”迷宫结构是否符合预期。
  //
  // 可选标记：
  // - S: start
  // - E: end
  // - P: player
  // - .: path（最短路径等）
  const { rows, cols, grid } = maze
  const startKey = options.start ? keyOf(options.start) : null
  const endKey = options.end ? keyOf(options.end) : null
  const playerKey = options.player ? keyOf(options.player) : null
  const pathKeys = new Set((options.path ?? []).map(keyOf))

  const lines: string[] = []
 
  function cellChar(r: number, c: number) {
    // 一个格子内部显示的字符：优先显示 player，其次 start/end，再其次 path。
    const k = `${r}_${c}`
    if (playerKey && k === playerKey) return 'P'
    if (startKey && k === startKey) return 'S'
    if (endKey && k === endKey) return 'E'
    if (pathKeys.has(k)) return '.'
    return ' '
  }

  for (let r = 0; r < rows; r++) {
    // 顶边行：用 "+---+" 这种形式表示该行每个 cell 的 top wall
    let top = '+'
    for (let c = 0; c < cols; c++) {
      const cell = grid[r]?.[c]
      top += (cell?.walls.t ? '---' : '   ') + '+'
    }
    lines.push(top)

    // 中间行：左右边界用 "|" 表示，内部用 cellChar 填充
    let mid = ''
    for (let c = 0; c < cols; c++) {
      const cell = grid[r]?.[c]
      mid += (cell?.walls.l ? '|' : ' ')
      mid += ` ${cellChar(r, c)} `
    }
    const lastCell = grid[r]?.[cols - 1]
    mid += lastCell?.walls.r ? '|' : ' '
    lines.push(mid)
  }

  // 尾行（最后一行的底边）：使用最后一行每个 cell 的 bottom wall 来渲染
  // 这行必须单独渲染，否则最后一行的下边界会丢失，迷宫看起来会“开口”。
  let bottom = '+'
  for (let c = 0; c < cols; c++) {
    const cell = grid[rows - 1]?.[c]
    bottom += (cell?.walls.b ? '---' : '   ') + '+'
  }
  lines.push(bottom)

  return lines.join('\n')
}
