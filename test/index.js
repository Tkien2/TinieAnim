//Code by TKien2
import * as TinieAnim from "../index.js"
const canvas = TinieAnim.createScreen(500,400)
const renderer = new TinieAnim.Render(canvas.element)
const center = new TinieAnim.Coordinates2(200,200)
const group = new TinieAnim.Group(
    new TinieAnim.Rectangle({
        x: 100, y: 100
    })
)
// const graph = new TinieAnim.Graph({
//     x: 200, y: 100,
//     xRange: [-10,10], yRange: [-5,20],
//     pxPerUnit: [15,10], xLabel: "x", yLabel: "y",
//     color: TinieAnim.COLORS.White,
//     plotColor: TinieAnim.COLORS.Yellow,
//     strokeWidth: 2, labelSize: 10,
// })
// graph.setFunction((x)=>{
//     return x
// })
// rect.setCoordinates2(new TinieAnim.Coordinates2(2,3))
console.log(group.getCoordinates2())
renderer.setBackgroundColor(TinieAnim.COLORS.Void)
renderer.addEntities(group)
renderer.render()