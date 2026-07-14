import type { CellPos, MazeCell, Maze } from './types'

function getPosKey(pos: CellPos): string{
    return `${pos.r}_${pos.c}`
}
function decodePosKey(posKey:string): CellPos{
    const [r, c] =  posKey.split('_')
    return {r: Number(r), c: Number(c)}
}

function inBounds(pos:CellPos, row: number, col: number){
    return pos.r >= 0 && pos.c >= 0 && pos.r < row && pos.c <col
}

function getNeighbors(pos: CellPos, row: number, col:number, grid: MazeCell[][]): CellPos[] {
    // 根据“墙是否打通”来计算可达邻居（不是单纯的上下左右都能走）。
    // 例如当前格子 top wall 为 false，表示可以向上走到 (r-1,c)。
    let candidates: CellPos[] = []
    if(!grid) return []
    const currGrid = grid?.[pos.r]?.[pos.c]

     // 按“上右下左”的顺序列出候选邻居，然后过滤掉越界的
    if(!currGrid?.walls.t){
        candidates.push({ r: pos.r - 1, c: pos.c })
    }
    if(!currGrid?.walls.r){
        candidates.push({ r: pos.r, c: pos.c + 1 })
    }
    if(!currGrid?.walls.b){
        candidates.push({ r: pos.r + 1, c: pos.c })
    }
    if(!currGrid?.walls.l){
        candidates.push({ r: pos.r, c: pos.c - 1 })
    }

    return candidates.filter((p) => inBounds(p, row, col))
}

export function findPath(mazeData: Maze, start: CellPos, end: CellPos): CellPos[]{
    // BFS 在无权图（每步代价=1）上求最短路径。
    //
    // 返回值：
    // - 有路：返回从 start 到 end 的路径（包含 start/end）
    // - 无路：返回 []
    //
    // edge case：起点和终点相同 => 路径就是单点
    if(start.r === end.r && start.c === end.c) return [start]
    if(!mazeData?.grid) return []
    
    const { rows, cols, grid } = mazeData
    const visitedSet = new Set() // 记录已访问过的格子
    const cameFrom = new Map() // 记录当前格子的来源格子，方便回溯

    const dq = []

    dq.push(start)
    // 入队就视为 visited （或者至少“第一次发现”就标记）,
    // 不然会出现邻居在 visted之前就把节点重复入队
    visitedSet.add(getPosKey(start))
    // 1. 找到 cell, 然后开始进入 while 循环
    let pointer = 0 
    while(pointer < dq.length){
        const curr = dq[pointer]
        pointer++
        if(!curr) continue
        const currKey = getPosKey(curr)

        // 抵达终点
        if(getPosKey(curr) === getPosKey(end)){
            break
        }

        const neighbors = getNeighbors(curr, rows, cols, grid).filter(e => !visitedSet.has(getPosKey(e))) as CellPos[]
        if(!neighbors.length){
            continue
        }
        
        // 记录格子的来源格子，方便回溯
        for(const n of neighbors){
            dq.push(n)
            visitedSet.add(getPosKey(n))
            cameFrom.set(getPosKey(n), currKey)
        }
    }

    const res = [] as CellPos[]
    const startKey = getPosKey(start)
    const endKey = getPosKey(end)


    // 从 end 开始，沿着 cameFrom 一直回溯到 start，然后再 reverse 得到正向路径
    res.push(end)

    let parentCell
    let childCell = endKey
    while(parentCell !== startKey){
            parentCell = cameFrom.get(childCell)
            if(!parentCell) { // 没有来源格子，说明没有路径, 无路可达,直接返回空数组
                return []
            }
            
            res.push(decodePosKey(parentCell))
            childCell = parentCell
    }

    return res.reverse()

}

// 获取最短距离，BFS 求解法
export function findDistanceBfs(mazeData: Maze, start: CellPos, end: CellPos): number {
    // 仅返回“最短步数”（distance = path.length - 1），不回溯整条路径。
    // - start=end => 0
    // - 无路可达 => -1
    if(start.r === end.r && start.c === end.c) return 0
    const { rows, cols, grid } = mazeData
    const visited = new Set<string>()
    const dist = new Map<string, number>()
    const q: CellPos[] = []

    const startKey = getPosKey(start)
    const endKey = getPosKey(end)

    q.push(start)
    visited.add(startKey)
    dist.set(startKey, 0)

    let pointer = 0
    while(pointer < q.length){
        const curr = q[pointer]
        pointer++

        if(!curr) continue
        const currKey = getPosKey(curr)
        const currDist = dist.get(currKey)
        if(currDist === undefined) continue

        let neighbors = getNeighbors(curr, rows, cols, grid)
        for(const n of neighbors){
            const nKey = getPosKey(n)
            if(visited.has(nKey)){
                continue
            }
            if(nKey === endKey){
                return currDist + 1
            }

            // 第一次发现某个点时写入 dist；在 BFS 的语义下，这个距离就是最短距离
            visited.add(nKey)
            dist.set(nKey, currDist + 1)
            q.push(n)
        }
    }

    return -1
}
