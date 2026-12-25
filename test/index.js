import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D
const scene = new TinieAnim.Scene(canvas.element)
scene.setBackgroundColor(TinieAnim.COLORS.Void)
// Create a rectangle
const t = new TinieAnim.Texture("https://wallpapers-clan.com/wp-content/uploads/2024/02/angel-beats-kanade-tachibana-with-wings-desktop-wallpaper-cover.jpg")
const p = new TinieAnim.Sprite({
    width: "auto", height: 150,
})
await p.loadTexture(t)
p.moveTo(200, 200)
const p2 = p.copy()
const gr = new TinieAnim.Group(p, p2)
const circle = new TinieAnim.Circle({
    radius: 4, color: TinieAnim.COLORS.Red
})
scene.addUpdater(()=>{
    circle.coordinates = gr.coordinates
})
scene.addEntities(gr, circle)
scene.play()
scene.shift(p, new TinieAnim.Vector2(150, 100))
scene.rotate(p, 0.15)
scene.moveTo(p2, new TinieAnim.Vector2(100,130))
scene.rotate(p2, -0.2)
scene.scale(p2, 2)
await scene.wait(1)
await scene.shift(gr, new TinieAnim.Vector2(120, 50))
scene.pause()