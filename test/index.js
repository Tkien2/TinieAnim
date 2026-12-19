import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene (I call it Render, dont ask me why)
const render = new TinieAnim.Scene(canvas.element)
render.setBackgroundColor(TinieAnim.COLORS.Void)
// Create a rectangle
const rect = new TinieAnim.Rectangle({
    x: 200, y: 200
})
const p = new TinieAnim.Polygon({
    x: 130, y: 230,
    vectorsArray: [
        new TinieAnim.Vector2(50, 50),
        new TinieAnim.Vector2(80, -80),
        new TinieAnim.Vector2(0, -80),
        new TinieAnim.Vector2(-60, 0)
    ],
    strokeWidth: 20, strokeColor: TinieAnim.COLORS.Orange
})
// updater will repeat codes every new frame
const updater = (dt)=>{
    // vector*time = displacement
    rect.shift(new TinieAnim.Vector2(25, 0).multiply(dt))
}
render.addUpdater(updater)

// Add rectangle to Render
render.addEntities(p)

// Render first frame
render.render()