# TinieAnim
A JavaScript mathematical animation library

![NPM Version](https://img.shields.io/npm/v/tinieanim?style=for-the-badge&color=blue)

![NPM Downloads](https://img.shields.io/npm/d18m/tinieanim?style=flat-square&logo=npm)

![license](https://img.shields.io/badge/license-MIT-blue)
![status](https://img.shields.io/badge/status-WIP-green)

# Important Notice
This library is currently **unstable**.

**Not recommended** for production use.

Detailed documentation is not available yet.

# Quick Tutorial
## Install
```
npm i tinieanim
```
# Quick Start
```javascript
import * as TinieAnim from "../index.js"
// Create canvas element
const canvas = TinieAnim.createScreen(500,400)
// canvas.element: HTMLCanvasElement
// canvas.ctx: CanvasRenderingContext2D

// Create a new Scene (I call it Render, dont ask me why)
const render = new TinieAnim.Render(canvas.element)
render.setBackgroundColor(TinieAnim.COLORS.Void)

// Create a rectangle
const rect = new TinieAnim.Rectangle({
    x: 200, y: 200
})

// updater will repeat codes every new frame
const updater = (dt)=>{
    // vector*time = displacement
    rect.shift(new TinieAnim.Vector2(25, 0).multiply(dt))
}
render.addUpdater(updater)

// Add rectangle to Render
render.addEntities(rect)

// Render first frame
render.render()
render.play()

// use 'await' if you want to wait before executing the next step
await render.wait(1000)

// You can pause an updater or remove it
// render.removeUpdater(updater)
render.disableUpdater(updater)

await render.moveTo(
    rect, //entity
    new TinieAnim.Coordinates2(100,100), //coords
    2, //duration in secs
    TinieAnim.animation.EASE_IN_OUT //timing function
)

// transform by using Matrix
render.transform(
    rect,
    new TinieAnim.Matrix([
        [1.2, 0.9],
        [0.3,1.5]
    ])
)

// rotate at the same time if you don't use 'await'
render.rotate(
    rect,
    2, //radian
    2, //duration in secs
)
```