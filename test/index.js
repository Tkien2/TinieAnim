import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene (I call it Render, dont ask me why)
const scene = new TinieAnim.Scene(canvas.element)
scene.setBackgroundColor(TinieAnim.COLORS.Void)
// Create a rectangle
const p = new TinieAnim.Arrow({
    start: new TinieAnim.Coordinates2(100,200),
    end: new TinieAnim.Coordinates2(50, 100)
})
p.function = x => x**2
p.coordinates = new TinieAnim.Coordinates2(100,200)
const c= new TinieAnim.Circle({
    radius: 3, color: TinieAnim.COLORS.Yellow
})
c.moveTo(p.coordinates)
scene.addEntities(p,c)
scene.render()
scene.play()
await scene.rotate(p, 2)
await scene.transform(p, new TinieAnim.Matrix(
    [
        [1,1],[0.4,1.3]
    ]
))
await scene.moveTo(p, new TinieAnim.Coordinates2(200, 200))
await scene.shift(p, new TinieAnim.Vector2(-10, -40))
await scene.scale(p, 0.3)
scene.pause()