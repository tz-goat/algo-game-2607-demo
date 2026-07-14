import { describe, it, expect } from 'vitest'
import { findPath, findDistanceBfs } from '@/maze/find-path'
import { TEST_MAZE_DEAD_END_REACHABLE, TEST_MAZE_INVALID, TEST_MAZE_VALID } from '@/maze/constants'
import { renderMaze } from '@/maze/draw-maze'


describe('findPath', () => {
    it('找到从起点到终点的路径', () => {
        const start = { r: 0, c: 0 }
        const end = { r: 2, c: 2 }
        console.log(renderMaze(TEST_MAZE_VALID, { start, end }))
        const path = findPath(TEST_MAZE_VALID, start, end)
        const dist = findDistanceBfs(TEST_MAZE_VALID, start, end)
        expect(path).toHaveLength(7)
        expect(dist).toEqual(path.length - 1)
    })

    it('start=end 时距离为 0，路径为单点', () => {
        const start = { r: 1, c: 1 }
        expect(findDistanceBfs(TEST_MAZE_VALID, start, start)).toBe(0)
        expect(findPath(TEST_MAZE_VALID, start, start)).toEqual([start])
    })

    it('存在死胡同但仍可达时，distance 仍应正确', () => {
        const start = { r: 0, c: 0 }
        const end = { r: 0, c: 2 }
        console.log(renderMaze(TEST_MAZE_DEAD_END_REACHABLE, { start, end }))

        const dist = findDistanceBfs(TEST_MAZE_DEAD_END_REACHABLE, start, end)
        const path = findPath(TEST_MAZE_DEAD_END_REACHABLE, start, end)
        expect(dist).toBe(2)
        expect(dist).toBe(path.length - 1)
    })

    it('无路可达时，distance=-1，path=[]', () => {
        const start = { r: 0, c: 0 }
        const end = { r: 2, c: 2 }
        console.log(renderMaze(TEST_MAZE_INVALID, { start, end }))
        expect(findDistanceBfs(TEST_MAZE_INVALID, start, end)).toBe(-1)
        expect(findPath(TEST_MAZE_INVALID, start, end)).toEqual([])
    })
})
