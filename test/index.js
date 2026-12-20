import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene (I call it Render, dont ask me why)
const scene = new TinieAnim.Scene(canvas.element)
scene.setBackgroundColor(TinieAnim.COLORS.Void)
// Create a rectangle
const rect = new TinieAnim.Rectangle({
    x: 200, y: 200, color: TinieAnim.COLORS.Red
})
const p = new TinieAnim.Rectangle({
    x: 100, y: 350
})
const pivot = new TinieAnim.Circle({
    radius: 3, color: TinieAnim.COLORS.Yellow
})
const gr = new TinieAnim.Group(rect, p)
scene.addUpdater(()=>{
    pivot.moveTo(gr.getCoordinates2())
})
scene.addEntities(gr,pivot)
// Render first frame
scene.render()
scene.play()

await scene.shift(rect, new TinieAnim.Vector2(120,20), 1)
await scene.moveTo(gr, new TinieAnim.Coordinates2(200, 100), 2)
scene.pause()