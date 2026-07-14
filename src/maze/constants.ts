import type { CellPos, MazeCell, Maze } from './types'
// 手写构造迷宫测试数据，用于测试 findPath 函数
export const TEST_MAZE_VALID: Maze = {
    rows: 3,
    cols: 3,
    grid: [
        [
            {
                walls: { t: true, r: true, b: false, l: true },
                visited: false
            },
            {
                walls: { t: true, r: false, b: true, l: true },
                visited: false
            },
            {
                walls: { t: true, r: true, b: false, l: false },
                visited: false
            }
        ],
        [
            {
                walls: { t: false, r: true, b: false, l: true },
                visited: false
            },
            {
                walls: { t: true, r: false, b: false, l: true },
                visited: false
            },
            {
                walls: { t: false, r: true, b: false, l: false },
                visited: false
            }
        ],
        [
            {
                walls: { t: false, r: false, b: true, l: true },
                visited: false
            },
            {
                walls: { t: false, r: true, b: true, l: false },
                visited: false
            },
            {
                walls: { t: false, r: true, b: true, l: true },
                visited: false
            }
        ]
    ]
}

export const TEST_MAZE_INVALID: Maze = {
    rows: 3,
    cols: 3,
    grid: [
        [
            {
                walls: { t: true, r: true, b: false, l: true },
                visited: false
            },
            {
                walls: { t: true, r: false, b: true, l: true },
                visited: false
            },
            {
                walls: { t: true, r: true, b: false, l: false },
                visited: false
            }
        ],
        [
            {
                walls: { t: false, r: true, b: false, l: true },
                visited: false
            },
            {
                walls: { t: true, r: false, b: false, l: true },
                visited: false
            },
            {
                walls: { t: false, r: true, b: false, l: false },
                visited: false
            }
        ],
        [
            {
                walls: { t: false, r: true, b: true, l: true },
                visited: false
            },
            {
                walls: { t: false, r: true, b: true, l: true },
                visited: false
            },
            {
                walls: { t: false, r: true, b: true, l: true },
                visited: false
            }
        ]
    ]
}

export const TEST_MAZE_DEAD_END_REACHABLE: Maze = {
    rows: 3,
    cols: 3,
    grid: [
        [
            { walls: { t: true, r: false, b: true, l: true }, visited: false },
            { walls: { t: true, r: false, b: false, l: false }, visited: false },
            { walls: { t: true, r: true, b: true, l: false }, visited: false }
        ],
        [
            { walls: { t: true, r: true, b: true, l: true }, visited: false },
            { walls: { t: false, r: true, b: true, l: true }, visited: false },
            { walls: { t: true, r: true, b: true, l: true }, visited: false }
        ],
        [
            { walls: { t: true, r: true, b: true, l: true }, visited: false },
            { walls: { t: true, r: true, b: true, l: true }, visited: false },
            { walls: { t: true, r: true, b: true, l: true }, visited: false }
        ]
    ]
}
