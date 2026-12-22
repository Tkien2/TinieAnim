import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene (I call it Render, dont ask me why)
const scene = new TinieAnim.Scene(canvas.element)
scene.setBackgroundColor(TinieAnim.COLORS.Void)
// Create a rectangle
const graph = new TinieAnim.Graph({
    xRange: [0, 10],
    yRange: [-2,11],
    pxPerUnit: [20, 20],
    x: 30, y: 100,
    stepDensity: 2
})
graph.setFunction(x => 1/x)
graph.shift(new TinieAnim.Vector2(20, 0))
scene.addEntities(graph)
scene.render()