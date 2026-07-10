export type CellPos = { r: number; c: number }
export type CellWalls = { t: boolean; r: boolean; b: boolean; l: boolean }
export type MazeCell = { walls: CellWalls; visited: boolean }
export type Maze = { rows: number; cols: number; grid: MazeCell[][] }
export type MazeLayout = { cellSize: number; offsetX: number; offsetY: number }